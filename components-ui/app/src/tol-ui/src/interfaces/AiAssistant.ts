/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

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