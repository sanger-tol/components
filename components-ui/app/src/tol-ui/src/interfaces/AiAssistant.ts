/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type { ChatModelAdapter } from "@assistant-ui/react";

/** Configuration for a Naut conversation. */
export interface PAssistantThread {
  /** Tab storage key scoped to this app and user. */
  sessionKey: string;
  /** Chat backend to use instead of the local preview. */
  adapter?: ChatModelAdapter;
}

/** Configuration for the Naut drawer and its navbar launcher. */
export interface PAiAssistant extends PAssistantThread {
  /** Navbar slot for the launcher, when navigation is visible. */
  launcherHost: HTMLDivElement | null;
}

/** Text retained from a single conversation message. */
export interface IChatText {
  /** Participant who sent the message. */
  role: "assistant" | "user";
  /** Plain text of the message. */
  content: string;
}

/** Conversation snapshot restored when navigating within the same tab. */
export interface IChatSession {
  /** Sent messages in conversation order. */
  messages: IChatText[];
  /** Unsent text in the composer. */
  draft: string;
}