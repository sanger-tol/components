/*
SPDX-FileCopyrightText: 2024 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { useHistory } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import {
  useAuth,
  setReturnUrlFromLocalStorage,
  getTokenFromLocalStorage,
  setTokenToLocalStorage,
  setUserToLocalStorage,
  API_PATHS,
} from "..";


export function useLogout() {
  const history = useHistory();
  const { setToken, setUser } = useAuth();

  return async () => {
    setReturnUrlFromLocalStorage(window.location.pathname);

    const token = getTokenFromLocalStorage();
    const idToken = localStorage.getItem("id_token") || "";

    setTokenToLocalStorage("");
    setUserToLocalStorage(null);
    localStorage.removeItem("id_token");
    setToken("");
    setUser(null);
    
    // Clear auth callback state (Android-specific: sessionStorage persists across logout)
    sessionStorage.removeItem("auth_callback_processed_url");
    
    try {
      if (token || idToken) {
        const response = await fetch(API_PATHS.API_PATH + "/auth/logout", {
          body: JSON.stringify({ token, id_token: idToken }),
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        if (!response.ok) throw new Error("Logout request failed");
        const { logoutUrl } = await response.json();
        if (logoutUrl) {
          if (Capacitor.isNativePlatform()) {
            history.push("/");
            await Browser.open({ url: logoutUrl });
          } else {
            window.location.assign(logoutUrl);
          }
          return;
        }
        throw new Error("Identity provider logout is not configured");
      }
    } catch (error) {
      console.error(error);
    }
    history.push("/");
  };
}
