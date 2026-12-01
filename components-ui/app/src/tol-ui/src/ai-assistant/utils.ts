/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type { ChatModelAdapter } from "@assistant-ui/react";
import { AI_ASSISTANT_MESSAGES } from "../constants/ai.constants";
import type { IChatSession, IChatText } from "../interfaces/AiAssistant";

/**
 * Reads a value from the current browser tab's session storage.
 * @param key - Storage key to look up.
 * @returns The stored value, or `null` if absent or storage is unavailable.
 */
export function readSessionItem(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Stores a value for this tab, ignoring storage failures so chat remains usable.
 * @param key - Storage key to update.
 * @param value - Serialized value to retain.
 */
export function writeSessionItem(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Chat remains usable in memory if browser storage is unavailable or full.
  }
}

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

    let text: string = AI_ASSISTANT_MESSAGES.FALLBACK;
    if (/\b(history|save|saved|private|privacy)\b/i.test(question)) {
      text = AI_ASSISTANT_MESSAGES.HISTORY;
    } else if (/\b(drawer|close|open|chat|use)\b/i.test(question)) {
      text = AI_ASSISTANT_MESSAGES.DRAWER;
    }
    return { content: [{ type: "text", text }] };
  },
};