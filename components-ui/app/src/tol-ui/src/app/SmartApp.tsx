/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { useState, useEffect } from "react";
import {
  Route as ReactRouter,
  BrowserRouter as Router,
  Switch,
  Redirect,
} from "react-router-dom";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import Navigation from "./Navigation";
import { AiAssistant } from "../ai-assistant";
import type { ChatModelAdapter } from "@assistant-ui/react";
import {
  Callback,
  PageNotFound,
  getTokenFromLocalStorage,
  getUserFromLocalStorage,
  AuthProvider,
  Footer,
  matomoAnalytics,
  env,
  Board,
  ValidationResultsViewer,
  BoardContextProvider,
  clearUnusedLocalStorage,
  TNavBrand,
  TNavConfig,
  TPageElements,
  getSystemDefaultNavConfig,
  collectRoutes,
  getProfileDefaultNavConfig,
  MyBoards,
  mergeNavConfigs,
  TsDataSource,
  PopUpMessage,
  WEB_APP,
  LoadingContent,
  CORE_CONFIG_DS,
  mergeAndNormaliseNavConfig,
  GlobalLoadingProvider,
  ACTIONS_DS,
  URL_PATHS,
  UserProfile,
  IUserProfileAdditionalConfigs,
  AppContextProvider,
  setUpAllowedDataspaces,
  setUpDefaultDataspace,
  PFooter,
  IMobileOptions,
  IUserProfileFunctions,
  AI_ASSISTANT_NAME,
  WEB_APP_DATA_SOURCE_INSTANCE,
  TDataObjectListOrNull,
  DATA_SOURCE_INSTANCE,
  getFieldByName,
  handleExpiredSignatureError,
  AppBackground,
} from "..";

export interface PSmartApp {
  /** Optional chat backend; defaults to an offline preview. */
  assistantAdapter?: ChatModelAdapter;
  /** Optional application-managed query cache. */
  queryClient?: QueryClient;
  /**
   * The web_app id to fetch the nav configs.
   * This includes navigation and profile navigation configs.
   */
  id: string;
  /**
   * The datasource for configuring the app.
   */
  configDataSource?: TsDataSource;
  /**
   * The datasource for fetching actions.
   */
  actionsDataSource?: TsDataSource;
  /**
   * The brand to display in the navigation bar.
   */
  brand: TNavBrand;
  /**
   * A navigation configuration.
   */
  navigation?: TNavConfig;
  /** Fetch navigation and dataspace configuration for the web app. Defaults to true. */
  fetchNavigation?: boolean;
  /**
   * A profile navigation configuration.
   */
  profileNavigation?: TNavConfig;
  /**
   * A React node mapping for page element references.
   */
  pageElements?: TPageElements;
  /**
   * If true, enables the login functionality.
   */
  login?: boolean;
  /**
   * If true, enables the registration functionality.
   */
  register?: boolean;
  /**
   * An optional custom callback URL for authentication.
   */
  customCallbackUrl?: string;
  /**
   * An optional prefix for routing.
   */
  routePrefix?: string;
  /**
   * If false, removes the footer from the application.
   */
  footer?: PFooter;
  /**
   * Flag to set mobile first navigation
   */
  mobileOptions?: IMobileOptions;
  /**
   * Optional configuration for the user profile form, including base and additional configs.
   * If not provided, the default configuration will be used.
   */
  profileFormConfigs?: {
    baseConfig?: any;
    baseConfigArgs?: any[];
    additionalConfigs?: IUserProfileAdditionalConfigs;
  } & IUserProfileFunctions;
  /**
   * Optional boolean flag to indicate whether to show a logout button in the profile page.
   */
  profileLogoutButton?: boolean;
}

/**
 * Root application component that composes routing, navigation, and default page elements.
 */
export function SmartApp(props: PSmartApp) {
  const {
    id,
    configDataSource = CORE_CONFIG_DS,
    actionsDataSource = ACTIONS_DS,
    brand,
    login = true,
    register = false,
    routePrefix,
    footer,
    profileFormConfigs,
    profileLogoutButton,
    queryClient,
    fetchNavigation = true,
  } = props;

  const [token, setToken] = useState(getTokenFromLocalStorage);
  const [user, setUser] = useState(getUserFromLocalStorage);
  const [globalLoading, setGlobalLoading] = useState(true);
  const [fetchedNavigation, setFetchedNavigation] = useState<TNavConfig>();
  const [fetchedProfileNavigation, setFetchedProfileNavigation] =
    useState<TNavConfig>();
  const [defaultDataspace, setDefaultDataspace] = useState<TsDataSource | undefined>();
  const [allowedDataspaces, setAllowedDataspaces] = useState<TsDataSource[] | undefined>();

  const [queryClientToUse] = useState(() => queryClient ?? new QueryClient());
  const [assistantLauncherHost, setAssistantLauncherHost] = useState<HTMLDivElement | null>(null);
  const assistantSessionKey = `tol-${AI_ASSISTANT_NAME}:${JSON.stringify([id, user?.id ?? null])}`;

  // Combines the system defaults and incoming config
  const baseNavigation = mergeNavConfigs(
    props.navigation,
    getSystemDefaultNavConfig(),
  );
  const baseProfileNavigation = mergeNavConfigs(
    getProfileDefaultNavConfig(),
    props.profileNavigation,
  );

  useEffect(() => {
    const siteId = env.MATOMO_SITE_ID;
    matomoAnalytics(siteId);
    clearUnusedLocalStorage();
  }, []);

  useEffect(() => {
    if (!fetchNavigation) {
      setGlobalLoading(false);
      return;
    }

    // If no id provided, skip fetching and just use local config
    if (!id) {
      setTimeout(() => setGlobalLoading(false), 100);
      throw Error("No web app ID provided");
    }

    let active = true;
    let loadingTimeout: ReturnType<typeof setTimeout> | undefined;
    setGlobalLoading(true);

    configDataSource
      .getListPage({
        objectType: WEB_APP_DATA_SOURCE_INSTANCE,
        filter: {
          and_: {
            [`${WEB_APP}.id`]: { eq: { value: id } }
          }
        },
        requestedFields: [
          "default_data_source_instance",
          `${WEB_APP}.navigation`,
          `${WEB_APP}.profile_navigation`,
          `${DATA_SOURCE_INSTANCE}.id`,
          `${DATA_SOURCE_INSTANCE}.ui_api_details`,
        ],
      })
      .then(async (objs: TDataObjectListOrNull) => {
        if (!active) return;
        if (!objs) throw Error(`No configuration found for web app with id: ${id}`);
        setFetchedNavigation(
          getFieldByName(objs[0], `${WEB_APP}.navigation`)
        );
        setFetchedProfileNavigation(
          getFieldByName(objs[0], `${WEB_APP}.profile_navigation`)
        );
        setDefaultDataspace(
          setUpDefaultDataspace(objs)
        );
        const allowed = await setUpAllowedDataspaces(objs);
        if (active) setAllowedDataspaces(allowed);
      })
      .catch((error) => {
        if (!active) return;
        console.error(error);
        const sessionExpired = handleExpiredSignatureError(error, setToken, setUser);
        if (!sessionExpired) {
          PopUpMessage({
            type: "warning",
            message:
              "Failed to fetch navigation configuration. Only using defaults.",
          });
        }
      })
      .finally(() => {
        if (!active) return;
        // Small delay as loading screen can feel abrupt if it disappears immediately
        loadingTimeout = setTimeout(() => setGlobalLoading(false), 300);
      });

    return () => {
      active = false;
      clearTimeout(loadingTimeout);
    };
  }, [configDataSource, id, fetchNavigation]);

  const navigation = mergeAndNormaliseNavConfig(
    baseNavigation,
    fetchNavigation ? fetchedNavigation : undefined,
    user,
    routePrefix,
  );
  const profileNavigation = mergeAndNormaliseNavConfig(
    baseProfileNavigation,
    fetchNavigation ? fetchedProfileNavigation : undefined,
    user,
    routePrefix,
  );

  const routeNavigation = mergeAndNormaliseNavConfig(
    baseNavigation,
    fetchNavigation ? fetchedNavigation : undefined,
    user,
    routePrefix,
    false,
  );
  const routeProfileNavigation = mergeAndNormaliseNavConfig(
    baseProfileNavigation,
    fetchNavigation ? fetchedProfileNavigation : undefined,
    user,
    routePrefix,
    false,
  );

  // Merging configs to collect all the routes
  const mergedNavigation: TNavConfig = mergeNavConfigs(
    routeNavigation,
    routeProfileNavigation,
  );

  // Always merge default page elements + incoming (incoming overrides defaults)
  const pageElements: TPageElements = {
    boardDetail: (
      <BoardContextProvider>
        <Board
          boardDataSource={configDataSource}
          actionsDataSource={actionsDataSource}
        />
      </BoardContextProvider>
    ),
    myBoards: (
      <MyBoards
        boardDataSource={configDataSource}
        actionsDataSource={actionsDataSource}
      />
    ),
    validationResultsDetail: <ValidationResultsViewer />,
    profile: <UserProfile {...profileFormConfigs} logout={profileLogoutButton} />,
    callback: <Callback {...props} />,
    ...(props.pageElements ?? {}),
  };

  // Merged props object to pass downstream so consumers see the merged values
  const navProps = {
    ...props,
    navigation,
    profileNavigation,
    pageElements,
    login,
    register,
  };

  const LoadingScreen = (
    <LoadingContent
      overlayNav
      brand={brand}
      className={!globalLoading ? "is-fading-out" : ""}
    />
  );

  return (
    <AppContextProvider
      id={id}
      navConfig={navigation}
      defaultDataspace={fetchNavigation ? defaultDataspace : undefined}
      allowedDataspaces={fetchNavigation ? allowedDataspaces : undefined}
    >
      <Router>
        <AppBackground navigation={mergedNavigation}>
          <QueryClientProvider client={queryClientToUse}>
            <AuthProvider
              value={{
                token,
                setToken,
                user,
                setUser,
              }}
            >
              <GlobalLoadingProvider
                value={{
                  globalLoading,
                  setGlobalLoading,
                }}
              >
                <Navigation {...navProps} assistantLauncherRef={setAssistantLauncherHost} />
                <div className="tol-smart-app">
                  <div className="tol-smart-app-content">
                    {/* Switch also needs loading screen to ensure smooth transition */}
                    {LoadingScreen}
                    {!globalLoading && (
                      <>
                        <Switch>
                          {collectRoutes(
                            mergedNavigation,
                            pageElements,
                            configDataSource,
                            actionsDataSource,
                          )}
                          <ReactRouter
                            path={URL_PATHS.PAGE_NOT_FOUND}
                            component={() => <PageNotFound />}
                          />
                          <ReactRouter path="*">
                            <Redirect to={URL_PATHS.PAGE_NOT_FOUND} />
                          </ReactRouter>
                        </Switch>
                      </>
                    )}
                  </div>
                </div>
                <Footer {...footer} />
                <AiAssistant key={assistantSessionKey} sessionKey={assistantSessionKey} adapter={props.assistantAdapter} launcherHost={assistantLauncherHost} />
              </GlobalLoadingProvider>
            </AuthProvider>
          </QueryClientProvider>
        </AppBackground>
      </Router>
    </AppContextProvider>
  );
}
