/*
SPDX-FileCopyrightText: 2022 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { useCallback, useEffect } from "react";
import { Redirect } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import {
  useAuth,
  getUrlLogin,
  getReturnUrlFromLocalStorage,
  setReturnUrlFromLocalStorage,
  tokenHasExpired,
  Button,
} from "..";
import type { PButton } from "..";


export interface PLogin {
  /** Optional button properties to override the default login button. */
  button?: PButton;
  /** Destination to return to after authentication. */
  returnUrl?: string;
}

/** The Login component renders a login button and handles the authentication flow. */
export function Login(props: PLogin) {
  const { button, returnUrl } = props;
  const { setToken, setUser } = useAuth();

  useEffect(() => {
    if (tokenHasExpired()) setToken("");
  }, []);

  const login = useCallback(() => {
  setReturnUrlFromLocalStorage(returnUrl || window.location.pathname);
  getUrlLogin().then((data) => {
    //@ts-ignore
    setUser(data.userData);
    if (Capacitor.isNativePlatform()) {
      Browser.open({ url: data.loginUrl });
    } else {
      //@ts-ignore
      window.location.href = data.loginUrl;
    }
  });
}, []);

  return tokenHasExpired() ? (
    <Button text="Login" icon="right-to-bracket" type="primary" {...button} onClick={login} />
  ) : (
    <Redirect to={getReturnUrlFromLocalStorage() || "/"} />
  );
}
