/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type {
  ChatModelAdapter,
  ChatModelRunResult,
  ThreadMessage
} from "@assistant-ui/react";
import {
  AI_ASSISTANT_DS,
  API_METHODS,
  readSessionItem,
} from "..";
import type { IChatSession, IChatText } from "..";

/**
 * Restores a validated snapshot of the conversation and composer.
 * @param key - Storage key scoped to the current app and user.
 * @returns The snapshot, or `undefined` if none is available or valid.
 */
export function readChatSession(key: string): IChatSession | undefined {
  try {
    const data = JSON.parse(readSessionItem(key) ?? "null");
    if (typeof data?.draft === "string" && Array.isArray(data.messages) &&
      data.messages.every((message: IChatText) => (message?.role === "user" || message?.role === "assistant") && typeof message.content === "string")) {
      return data;
    }
  } catch {
    // Ignore stale or invalid chat data.
  }
}

/** Adapter for the AI assistant that communicates with the backend chat service. */
export const aiAssistantAdapter: ChatModelAdapter = {
  /**
  * Runs the chat model with the given messages and abort signal.
  * @param options - The current conversation and abort signal.
  * @returns The result of the chat model run.
  */
  async run({ messages, abortSignal }:
    { messages: ThreadMessage[]; abortSignal: AbortSignal }):
    Promise<ChatModelRunResult> {
    const conversation = messages
      .filter(message => message.role === "user" || message.role === "assistant")
      .map(message => ({
        role: message.role,
        content: message.content
          .filter(part => part.type === "text")
          .map(part => part.text)
          .join("\n"),
      }))
      .filter(message => message.content.length > 0);

    const { data } = await AI_ASSISTANT_DS.custom({
      method: API_METHODS.POST,
      resource: "chat",
      body: { messages: conversation },
      options: { signal: abortSignal },
    });

    return { content: [{ type: "text", text: data.message }] };
  },
};
