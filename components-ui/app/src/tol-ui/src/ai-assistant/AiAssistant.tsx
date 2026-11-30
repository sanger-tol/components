/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type { ChatModelAdapter } from "@assistant-ui/react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Placeholder } from "..";
import { readSessionItem, writeSessionItem } from "./session";

const AssistantThread = lazy(() =>
  import("./AssistantThread").then(({ AssistantThread }) => ({ default: AssistantThread })),
);

export interface PAiAssistant {
  /** Tab storage key scoped to this app and user. */
  sessionKey: string;
  /** Navbar slot for the launcher, when navigation is visible. */
  launcherHost: HTMLDivElement | null;
  /** Chat backend to use instead of the local preview. */
  adapter?: ChatModelAdapter;
}

/**
 * Displays a docked chat on desktop and a modal chat on mobile.
 * @returns The launcher and its accessible chat dialog.
 */
export function AiAssistant(props: PAiAssistant) {
  const { adapter, launcherHost, sessionKey } = props;
  const openKey = `${sessionKey}:open`;
  const [open, setOpen] = useState(() => readSessionItem(openKey) === "true");
  const [started, setStarted] = useState(open);
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel || !open) return;

    const mobile = window.matchMedia("(max-width: 767px)");
    const show = () => {
      if (panel.open) panel.close();
      if (mobile.matches) {
        panel.showModal();
      } else {
        panel.show();
      }
    };

    show();
    mobile.addEventListener("change", show);
    return () => {
      mobile.removeEventListener("change", show);
      panel.close();
      launcher.current?.focus({ preventScroll: true });
    };
  }, [open]);

  const toggleAssistant = () => {
    setStarted(true);
    writeSessionItem(openKey, String(!open));
    setOpen(!open);
  };

  const closeAssistant = () => {
    writeSessionItem(openKey, "false");
    setOpen(false);
  };

  return (
    <>
      {launcherHost && createPortal(<Button
        ref={launcher}
        icon="robot"
        text="Naut (Beta)"
        type="primary"
        aria-controls="tol-ai-panel"
        aria-expanded={open}
        onClick={toggleAssistant}
      />, launcherHost)}
      <dialog
        id="tol-ai-panel"
        className="tol-ai-panel"
        ref={dialog}
        aria-labelledby="tol-ai-heading"
        onCancel={(event) => {
          event.preventDefault();
          closeAssistant();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") closeAssistant();
        }}
      >
        <header>
          <strong id="tol-ai-heading">Your AI Assistant - Naut</strong>
          <Button icon="minus" type="warning" outline aria-label="Minimize Naut chat" onClick={closeAssistant} />
        </header>
        {started && (
          <Suspense fallback={
            <div className="tol-ai-history" role="status" aria-label="Loading Naut chat">
              <Placeholder clear loader />
            </div>
          }>
            <AssistantThread adapter={adapter} sessionKey={sessionKey} />
          </Suspense>
        )}
      </dialog>
    </>
  );
}