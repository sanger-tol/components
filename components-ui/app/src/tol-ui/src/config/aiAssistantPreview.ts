/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type { ChatModelAdapter } from "@assistant-ui/react";

/** Local fallback for apps without a connected chat backend. */
export const AI_ASSISTANT_PREVIEW_ADAPTER: ChatModelAdapter = {
  /**
   * @param options - The current conversation from assistant-ui.
   * @returns A preview reply based on the latest message, without making a network request.
   */
  async run({ messages }) {
    const question = messages[messages.length - 1]?.content
      .map((part) => part.type === "text" ? part.text : "")
      .join(" ") ?? "";

    let text: string;
    if (/\b(history|save|saved|private|privacy)\b/i.test(question)) {
      text = "This preview keeps your conversation and unsent draft in this browser tab as you change pages or reload. It doesn’t save them to a server.";
    } else if (/\b(drawer|close|open|chat|use)\b/i.test(question)) {
      text = "Use the robot button to open Naut. On desktop you can keep working beside the chat. Use the close button to return to the full page.";
    } else {
      text = "I’m in offline preview mode, so I can’t look up live data. I can explain how to use this chat or what happens to your chat history.";
    }

    return { content: [{ type: "text", text }] };
  },
};