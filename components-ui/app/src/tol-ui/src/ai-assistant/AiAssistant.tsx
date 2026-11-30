/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ChatModelAdapter } from "@assistant-ui/react";
import { Loader } from "rsuite";
import { Button } from "../buttons/Button";

const AssistantThread = lazy(() => import("./AssistantThread"));

export function AiAssistant({ adapter }: { adapter?: ChatModelAdapter }) {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel || !open) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const show = () => {
      if (panel.open) panel.close();
      if (mobile.matches) panel.showModal();
      else panel.show();
    };
    show();
    mobile.addEventListener("change", show);
    return () => {
      mobile.removeEventListener("change", show);
      panel.close();
      launcher.current?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <Button wrapperClassName="tol-ai-launcher" ref={launcher} icon="robot" size="lg" type="edit"
        aria-label="Toggle AI assistant" aria-controls="tol-ai-panel" aria-expanded={open}
        onClick={() => { setStarted(true); setOpen(!open); }} />
      <dialog id="tol-ai-panel" className="tol-ai-panel" ref={dialog}
        aria-labelledby="tol-ai-heading"
        onCancel={event => { event.preventDefault(); setOpen(false); }}
        onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>
        <header>
          <strong id="tol-ai-heading">AI assistant</strong>
          <Button icon="xmark" outline aria-label="Close AI assistant" onClick={() => setOpen(false)} />
        </header>
        {started && <Suspense fallback={<Loader role="status" content="Loading chat…" />}>
          <AssistantThread adapter={adapter} />
        </Suspense>}
      </dialog>
    </>
  );
}