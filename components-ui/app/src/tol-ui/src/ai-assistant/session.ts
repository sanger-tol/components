/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

interface ChatText {
  role: "assistant" | "user";
  content: string;
}

export interface ChatSession {
  messages: ChatText[];
  draft: string;
}

export function readSessionItem(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSessionItem(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Chat remains usable in memory if browser storage is unavailable or full.
  }
}

export function readChatSession(key: string): ChatSession | undefined {
  try {
    const data = JSON.parse(readSessionItem(key) ?? "null");
    if (typeof data?.draft === "string" && Array.isArray(data.messages) &&
      data.messages.every((message: ChatText) => (message?.role === "user" || message?.role === "assistant") && typeof message.content === "string")) {
      return data;
    }
  } catch {
    // Ignore stale or invalid chat data.
  }
}