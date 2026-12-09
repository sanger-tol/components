/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type { ChatModelAdapter } from "@assistant-ui/react";
import {
  AI_ASSISTANT_MESSAGES,
  AI_ASSISTANT_PREVIEW_TERMS,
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

/** Local fallback for apps without a connected chat backend. */
export const aiAssistantPreviewAdapter: ChatModelAdapter = {
  /**
   * Selects an offline reply from the text of the latest message.
   * @param options - The current conversation from assistant-ui.
   * @returns A text reply without making a network request.
   */
  async run({ messages }) {
    const question = messages[messages.length - 1]?.content
      .map((part) => part.type === "text" ? part.text : "")
      .join(" ") ?? "";

    const lowerQuestion = question.toLowerCase();
    let text: string = AI_ASSISTANT_MESSAGES.FALLBACK;
    if (AI_ASSISTANT_PREVIEW_TERMS.HISTORY.some(term => lowerQuestion.includes(term))) {
      text = AI_ASSISTANT_MESSAGES.HISTORY;
    } else if (AI_ASSISTANT_PREVIEW_TERMS.DRAWER.some(term => lowerQuestion.includes(term))) {
      text = AI_ASSISTANT_MESSAGES.DRAWER;
    }
    return { content: [{ type: "text", text }] };
  },
};