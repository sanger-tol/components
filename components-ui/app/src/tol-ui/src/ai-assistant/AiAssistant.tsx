/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import aiAssistantIcon from "../images/ai-assistant.svg";
import { AI_ASSISTANT_NAME } from "../constants/ai.constants";
import { Icon } from "../general/Icon";
import { Placeholder } from "../general/Placeholder";
import { useOnResize } from "../hooks/useOnResize";
import type { PAiAssistant } from "../interfaces/AiAssistant";
import { Drawer } from "../overlays/Drawer";
import { readSessionItem, writeSessionItem } from "./utils";

const AssistantThread = lazy(() =>
  import("./AssistantThread").then(({ AssistantThread }) => ({ default: AssistantThread })),
);

/**
 * Displays a docked chat on desktop and a modal chat on mobile.
 * @returns The launcher and its accessible chat dialog.
 */
export function AiAssistant(props: PAiAssistant) {
  const { adapter, launcherHost, sessionKey } = props;
  const openKey = `${sessionKey}:open`;
  const [open, setOpen] = useState(() => readSessionItem(openKey) === "true");
  const [started, setStarted] = useState(open);
  const [closing, setClosing] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const viewport = useRef<Element | null>(null);
  if (!viewport.current && typeof document !== "undefined") {
    viewport.current = document.documentElement;
  }
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth <= 767);

  useOnResize(viewport, () => setIsMobile(window.innerWidth <= 767), ".tol-smart-app");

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
        closeButtonProps={{
          icon: "minus",
          type: "warning",
          outline: true,
          wrapperClassName: "tol-ai-drawer-close",
          "aria-label": `Minimize ${AI_ASSISTANT_NAME} chat`,
        }}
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