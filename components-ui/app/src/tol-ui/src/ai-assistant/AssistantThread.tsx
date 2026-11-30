/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import {
  AssistantRuntimeProvider, ComposerPrimitive, MessagePrimitive,
  ThreadPrimitive, useLocalRuntime, type ChatModelAdapter,
} from "@assistant-ui/react";
import { Input, Panel } from "rsuite";
import { Button } from "../buttons/Button";

// Device-local preview only; a connected app can supply its own model adapter.
const previewAdapter: ChatModelAdapter = {
  async run({ messages }) {
    const question = messages[messages.length - 1]?.content
      .map(part => part.type === "text" ? part.text : "").join(" ") ?? "";
    const text = /\b(history|save|saved|private|privacy)\b/i.test(question)
      ? "This preview keeps messages in this tab only. Close and reopen the drawer to continue; reload the page to clear the conversation."
      : /\b(drawer|close|open|chat|use)\b/i.test(question)
        ? "Use the AI button to open the chat. On desktop you can keep working beside it. Use the close button to return to the full page."
        : "I’m a local preview, not a connected AI model yet. I can explain how to use this drawer or what happens to your chat history, but I can’t query portal data.";
    return { content: [{ type: "text", text }] };
  },
};

function ChatMessage({ sender }: { sender: string }) {
  return <MessagePrimitive.Root className="tol-ai-message">
    <Panel bordered>
      <strong>{sender}</strong>
      <MessagePrimitive.Parts />
    </Panel>
  </MessagePrimitive.Root>;
}

const messages = {
  UserMessage: () => <ChatMessage sender="You" />,
  AssistantMessage: () => <ChatMessage sender="Assistant" />,
};

export default function AssistantThread({ adapter }: { adapter?: ChatModelAdapter }) {
  const runtime = useLocalRuntime(adapter ?? previewAdapter);
  return <AssistantRuntimeProvider runtime={runtime}>
    <ThreadPrimitive.Root className="tol-ai-thread">
      <ThreadPrimitive.Viewport className="tol-ai-history" role="log" aria-label="Chat messages">
        <ThreadPrimitive.Empty>
          <h2>How can I help?</h2>
          <p>{adapter ? "Ask a question to get started." : "Local preview · Try asking “Is my chat history saved?”"}</p>
        </ThreadPrimitive.Empty>
        <ThreadPrimitive.Messages components={messages} />
      </ThreadPrimitive.Viewport>
      <ComposerPrimitive.Root className="tol-ai-composer">
        <Input as={ComposerPrimitive.Input} aria-label="Message to the assistant" placeholder="Ask a question…" />
        <ComposerPrimitive.Send asChild>
          <Button type="primary" text="Send" icon="paper-plane" />
        </ComposerPrimitive.Send>
      </ComposerPrimitive.Root>
    </ThreadPrimitive.Root>
  </AssistantRuntimeProvider>;
}