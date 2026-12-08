/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { MessagePrimitive, useAuiState } from "@assistant-ui/react";
import { AI_ASSISTANT_NAME } from "../constants/ai.constants";

/** Displays the sender and contents of a user message or assistant reply. */
export function ChatMessage() {
  const isAssistant = useAuiState((state) => state.message.role === "assistant");

  return (
    <MessagePrimitive.Root
      className={`tol-ai-message ${isAssistant ? "tol-primary-translucent-bg" : "tol-ai-message-user"}`}
    >
      <strong>{isAssistant ? AI_ASSISTANT_NAME : "You"}</strong>
      <MessagePrimitive.Parts />
    </MessagePrimitive.Root>
  );
}