/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import {
  AssistantRuntimeProvider,
  ChatModelAdapter,
  ComposerPrimitive,
  ThreadPrimitive,
  useLocalRuntime,
} from "@assistant-ui/react";
import { useEffect, useState } from "react";
import {
  AI_ASSISTANT_MESSAGES,
  AI_ASSISTANT_NAME,
  aiAssistantPreviewAdapter,
  Button,
  ChatMessage,
  readChatSession,
  writeSessionItem,
} from "..";
import type { PButton } from "..";


/** Configuration for a Naut conversation. */
export interface PAssistantThread {
  /** Tab storage key scoped to this app and user. */
  sessionKey: string;
  /** Chat backend to use instead of the local preview. */
  adapter?: ChatModelAdapter;
}

/**
 * The conversation history and message composer.
 */
export function AssistantThread(props: PAssistantThread) {
  const { adapter, sessionKey } = props;
  const [saved] = useState(() => readChatSession(sessionKey));
  const welcomeText = adapter ? AI_ASSISTANT_MESSAGES.WELCOME : AI_ASSISTANT_MESSAGES.PREVIEW_WELCOME;
  const runtime = useLocalRuntime(adapter ?? aiAssistantPreviewAdapter, {
    initialMessages: saved?.messages.length ? saved.messages : [{ role: "assistant", content: welcomeText }],
  });

  const startNewChat = () => {
    runtime.thread.cancelRun();
    runtime.thread.reset([{ role: "assistant", content: welcomeText }]);
    runtime.thread.composer.setText("");
    writeSessionItem(sessionKey, JSON.stringify({ messages: [], draft: "" }));
  };

  useEffect(() => {
    const { thread } = runtime;
    if (saved?.draft) thread.composer.setText(saved.draft);

    // Client-side routes keep the runtime mounted. Snapshot text before a full navigation.
    const save = () => {
      const messages = thread.getState().messages.flatMap(({ role, content }) => {
        if (role !== "user" && role !== "assistant") return [];
        const text = content.flatMap(part => part.type === "text" ? [part.text] : []).join("\n");
        return text ? [{ role, content: text }] : [];
      });
      writeSessionItem(sessionKey, JSON.stringify({ messages, draft: thread.composer.getState().text }));
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [runtime, saved, sessionKey]);

  const addButton: PButton = {
    onClick: startNewChat,
    icon: "plus",
    tooltip: "Creates a new session",
    testid: "new-chat-button",
    "aria-controls": "tol-ai-thread",
    "aria-label": "New chat",
    "aria-expanded": "false"
  };

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ThreadPrimitive.Root className="tol-ai-thread">
        <ThreadPrimitive.Viewport className="tol-ai-history" role="log" aria-label="Chat messages">
          <ThreadPrimitive.Messages components={{ UserMessage: ChatMessage, AssistantMessage: ChatMessage }} />
        </ThreadPrimitive.Viewport>
        <ComposerPrimitive.Root className="tol-ai-composer">
          <ComposerPrimitive.Input
            className="rs-input"
            aria-label={`Message to ${AI_ASSISTANT_NAME}`}
            placeholder="Ask a question…"
          />
          <Button
            {...addButton}
          />
          <ComposerPrimitive.Send asChild>
            <Button type="primary" text="Send" icon="paper-plane" />
          </ComposerPrimitive.Send>
        </ComposerPrimitive.Root>
      </ThreadPrimitive.Root>
    </AssistantRuntimeProvider>
  );
}