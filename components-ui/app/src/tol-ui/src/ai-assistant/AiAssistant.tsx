/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  aiAssistantIcon,
  AI_ASSISTANT_NAME,
  BUTTONS,
  Drawer,
  Icon,
  Placeholder,
  readSessionItem,
  useAuth,
  useOnResize,
  USER_ROLES,
  writeSessionItem,
  hasRoles,
} from "..";
import type { PAssistantThread, PButton } from "..";

const AssistantThread = lazy(() =>
  import("./AssistantThread").then(({ AssistantThread }) => ({ default: AssistantThread })),
);


/** Configuration for the Naut drawer and its navbar launcher. */
export interface PAiAssistant extends PAssistantThread {
  /** Navbar slot for the launcher, when navigation is visible. */
  launcherHost: HTMLDivElement | null;
}

/**
 * Displays a docked chat on desktop and a modal chat on mobile.
 * @returns The launcher and its accessible chat dialog.
 */
export function AiAssistant(props: PAiAssistant) {
  const { user } = useAuth();
  const { adapter, launcherHost, sessionKey } = props;
  const openKey = `${sessionKey}:open`;
  const [open, setOpen] = useState<boolean>(() => readSessionItem(openKey) === "true");
  const [started, setStarted] = useState<boolean>(open);
  const [closing, setClosing] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(() => window.innerWidth <= 767);

  const launcher = useRef<HTMLButtonElement>(null);
  const viewport = useRef<Element | null>(null);
  if (typeof document !== "undefined") viewport.current = document.documentElement;

  useOnResize(viewport, () => setIsMobile(window.innerWidth <= 767), ".tol-smart-app");

  const canUseAssistant = hasRoles(user?.roles, [USER_ROLES.WARDEN]);
  if (!canUseAssistant) return null;

  useEffect(() => {
    if (!closing) return;

    const app = document.getElementById("tol-smart-app-background");
    if (!app) {
      setClosing(false);
      return;
    }

    const finishExpansion = (event: AnimationEvent) => {
      if (event.target === app && event.animationName === "tol-ai-app-expand") {
        setClosing(false);
      }
    };

    app.classList.add("tol-ai-app-expanding");
    app.addEventListener("animationend", finishExpansion);
    const fallback = window.setTimeout(() => setClosing(false), 350);

    return () => {
      window.clearTimeout(fallback);
      app.removeEventListener("animationend", finishExpansion);
      app.classList.remove("tol-ai-app-expanding");
    };
  }, [closing]);

  const setAssistantOpen = (nextOpen: boolean) => {
    const app = document.getElementById("tol-smart-app-background");
    if (nextOpen) {
      app?.classList.remove("tol-ai-app-expanding");
      setClosing(false);
    } else if (open && window.innerWidth >= 768) {
      app?.classList.add("tol-ai-app-expanding");
      setClosing(true);
    }
    writeSessionItem(openKey, String(nextOpen));
    setOpen(nextOpen);
    if (!nextOpen) launcher.current?.focus({ preventScroll: true });
  };

  const toggleAssistant = () => {
    setStarted(true);
    setAssistantOpen(!open);
  };

  const minusButton: PButton = {
    ...BUTTONS.MINUS,
    wrapperClassName: "tol-ai-drawer-close",
    "aria-label": `Minimize ${AI_ASSISTANT_NAME} chat`,
  };

  return (
    <>
      {launcherHost &&
        createPortal(
          <Icon
            svg={aiAssistantIcon}
            size="2xl"
            buttonRef={launcher}
            onClick={toggleAssistant}
            aria-label={`${AI_ASSISTANT_NAME} assistant (Beta)`}
            aria-controls="tol-ai-panel"
            aria-expanded={open}
          />,
          launcherHost
        )
      }
      <Drawer
        id="tol-ai-panel"
        open={open}
        setOpen={setAssistantOpen}
        title={`Your AI Assistant - ${AI_ASSISTANT_NAME} (Beta)`}
        className={`tol-ai-drawer${open ? " tol-ai-drawer-open" : ""}`}
        size="md"
        backdrop={isMobile}
        autoFocus={isMobile}
        enforceFocus={isMobile}
        showFooter={false}
        closeButtonProps={minusButton}
      >
        {started && (
          <Suspense fallback={
            <div className="tol-ai-history" role="status" aria-label={`Loading ${AI_ASSISTANT_NAME} chat`}>
              <Placeholder clear loader />
            </div>
          }>
            <AssistantThread adapter={adapter} sessionKey={sessionKey} />
          </Suspense>
        )}
      </Drawer>
    </>
  );
}