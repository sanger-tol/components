/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

/** Display name of the AI assistant. */
export const AI_ASSISTANT_NAME = "Naut";

/** Keywords that select local preview replies. */
export const AI_ASSISTANT_PREVIEW_TERMS = {
  HISTORY: ["history", "save", "saved", "private", "privacy"],
  DRAWER: ["drawer", "close", "open", "chat", "use"],
} as const;

/** Greetings and local preview replies displayed by the assistant. */
export const AI_ASSISTANT_MESSAGES = {
  WELCOME: `Hey, I’m ${AI_ASSISTANT_NAME}, your AI assistant. What would you like to know?`,
  PREVIEW_WELCOME: `Hey, I’m ${AI_ASSISTANT_NAME}, your AI assistant. I’m in offline preview mode, so I can’t look up live data. Try asking me “Is my chat history saved?”`,
  HISTORY: "This preview keeps your conversation and unsent draft in this browser tab as you change pages or reload. It doesn’t save them to a server.",
  DRAWER: `Use the robot button to open ${AI_ASSISTANT_NAME}. On desktop you can keep working beside the chat. Use the close button to return to the full page.`,
  FALLBACK: "I’m in offline preview mode, so I can’t look up live data. I can explain how to use this chat or what happens to your chat history.",
} as const;