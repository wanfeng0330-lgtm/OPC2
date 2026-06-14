"use client";

import { useState, useCallback } from "react";
import { ChatMessage } from "@/types";
import { ChatPanel } from "@/components/ai/chat-panel";
import { AgentTracePanel } from "@/components/ai/agent-trace-panel";

export default function AIAssistantPage() {
  const [traceMessage, setTraceMessage] = useState<ChatMessage | null>(null);

  const handleAssistantMessage = useCallback(
    (message: ChatMessage) => {
      if (message.agentTrace && message.agentTrace.length > 0) {
        setTraceMessage(message);
      }
    },
    []
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Left panel: Chat (60%) */}
      <div className="flex w-[60%] shrink-0 border-r border-border">
        <ChatPanel
          onShowTrace={(msg) => setTraceMessage(msg)}
          onAssistantMessage={handleAssistantMessage}
        />
      </div>

      {/* Right panel: Agent trace (40%) */}
      <div className="flex w-[40%] shrink-0">
        <AgentTracePanel message={traceMessage} />
      </div>
    </div>
  );
}
