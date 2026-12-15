/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { createContext } from "react";
import type { ReactNode } from "react";
import type { TNavConfig } from "..";
import type { TsDataSource } from "../datasource/TsDataSource";

export interface IAppContextValue {
  /** Application ID used for the web_app configuration. */
  id: string;
  /** The navigation configuration for the application. */
  navConfig: TNavConfig;
  /** Default data source instance configured for the application. */
  defaultDataspace: TsDataSource | undefined;
  /** Data source instances allowed for the application. */
  allowedDataspaces: TsDataSource[] | undefined;
}

export interface IAppContextProviderProps extends IAppContextValue {
  children: ReactNode;
}

export const AppContext = createContext<IAppContextValue | undefined>(undefined);

export function AppContextProvider({
  children,
  id,
  navConfig,
  defaultDataspace,
  allowedDataspaces,
}: IAppContextProviderProps) {
  return (
    <AppContext.Provider value={{ id, navConfig, defaultDataspace, allowedDataspaces }}>
      {children}
    </AppContext.Provider>
  );
}
