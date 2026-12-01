/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

/** Greetings and local preview replies displayed by Naut. */
export const AI_ASSISTANT_MESSAGES = {
  WELCOME: "Hey, I’m Naut, your AI assistant. What would you like to know?",
  PREVIEW_WELCOME: "Hey, I’m Naut, your AI assistant. I’m in offline preview mode, so I can’t look up live data. Try asking me “Is my chat history saved?”",
  HISTORY: "This preview keeps your conversation and unsent draft in this browser tab as you change pages or reload. It doesn’t save them to a server.",
  DRAWER: "Use the robot button to open Naut. On desktop you can keep working beside the chat. Use the close button to return to the full page.",
  FALLBACK: "I’m in offline preview mode, so I can’t look up live data. I can explain how to use this chat or what happens to your chat history.",
} as const;