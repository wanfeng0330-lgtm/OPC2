"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Conversation, ChatMessage } from "@/types";
import { mockConversations, mockMessages } from "@/lib/mock/data";
import { ConversationList } from "./conversation-list";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { Bot } from "lucide-react";

interface ChatPanelProps {
  onShowTrace: (message: ChatMessage) => void;
  onAssistantMessage?: (message: ChatMessage) => void;
}

// Helper to create agent trace steps
function makeTraceStep(agent: string, action: string, input: string, output: string, duration: number) {
  return { agent, action, input, output, duration, timestamp: new Date().toISOString() };
}

// Simulated AI responses based on user input keywords
function getSimulatedResponse(input: string): { content: string; agentTrace: ChatMessage["agentTrace"] } {
  // 5-agent workflow: 风险/分析
  if (/风险|分析/.test(input)) {
    return {
      content:
        "我已完成风险分析，以下是详细报告：\n\n### 风险评估结果\n经过多Agent协作分析，当前项目存在以下风险：\n\n- **进度风险**：关键路径上的任务存在延期可能\n- **成本风险**：实际支出已超出预算15%\n- **质量风险**：测试覆盖率不足，缺陷率偏高\n\n> 数据来源：项目管理系统 + 知识库 + 风险评估模型",
      agentTrace: [
        makeTraceStep("需求分析Agent", "意图识别", "用户提问", "意图：risk_analysis，需要全面风险评估", 0.3),
        makeTraceStep("知识检索Agent", "RAG检索", "项目风险相关知识", "检索到8条相关案例和SOP", 0.8),
        makeTraceStep("风险分析Agent", "风险评估", "项目数据+知识库", "识别3项高风险因素，2项中风险因素", 1.2),
        makeTraceStep("报告生成Agent", "报告生成", "风险分析结果", "生成结构化风险评估报告", 0.6),
        makeTraceStep("审核Agent", "质量审核", "风险评估报告", "审核通过，数据来源可靠，结论合理", 0.4),
      ],
    };
  }

  // 4-agent workflow: 报告/月报
  if (/报告|月报/.test(input)) {
    return {
      content:
        "我已为您生成项目报告，请查看：\n\n### 项目经营概况\n本月项目整体运行情况如下：\n\n- **在执行项目**：12个，较上月增加2个\n- **预算执行率**：87%，整体可控\n- **高风险项目**：3个需重点关注\n- **交付准时率**：92%\n\n> 数据来源：项目管理系统 + 知识库",
      agentTrace: [
        makeTraceStep("需求分析Agent", "意图识别", "用户提问", "意图：report_generation，需要生成项目报告", 0.2),
        makeTraceStep("知识检索Agent", "RAG检索", "项目报告模板和历史数据", "检索到5份相关模板和3份历史报告", 0.7),
        makeTraceStep("报告生成Agent", "报告生成", "项目数据+模板", "生成项目经营概况月报", 0.9),
        makeTraceStep("审核Agent", "质量审核", "项目报告", "审核通过，数据准确，格式规范", 0.3),
      ],
    };
  }

  // 3-agent workflow: 知识/查找/案例
  if (/知识|查找|案例/.test(input)) {
    return {
      content:
        "我已为您检索到相关知识，请查看：\n\n### 检索结果\n根据您的需求，找到以下相关内容：\n\n- **案例**：某银行核心系统升级项目 - 成功案例，预算偏差控制在5%以内\n- **SOP**：项目风险识别标准流程 - 适用于所有在执行项目\n- **模板**：项目月报模板 - 含成本、进度、质量三维度\n\n> 数据来源：知识库",
      agentTrace: [
        makeTraceStep("需求分析Agent", "意图识别", "用户提问", "意图：knowledge_search，需要检索知识库", 0.2),
        makeTraceStep("知识检索Agent", "RAG检索", "相关知识内容", "检索到3条相关知识条目", 0.6),
        makeTraceStep("报告生成Agent", "结果整理", "检索结果", "整理为结构化展示", 0.3),
      ],
    };
  }

  // Default: 2-agent workflow
  return {
    content:
      "我正在分析您的问题，请稍候...\n\n### 分析结果\n根据当前项目数据，我已完成初步分析。如需更详细的信息，请提供具体的项目名称或分析维度。\n\n> 数据来源：项目管理系统 + 知识库",
    agentTrace: [
      makeTraceStep("需求分析Agent", "意图识别", "用户提问", "意图：general_query，需要进一步明确", 0.2),
      makeTraceStep("知识检索Agent", "RAG检索", "项目管理相关知识", "检索到2条相关知识", 0.5),
    ],
  };
}

export function ChatPanel({ onShowTrace, onAssistantMessage }: ChatPanelProps) {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [activeConvId, setActiveConvId] = useState<string>(mockConversations[0]?.id || "");
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(mockMessages);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeMessages = useMemo(() => messagesMap[activeConvId] || [], [messagesMap, activeConvId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages]);

  const handleSelectConversation = useCallback((id: string) => {
    setActiveConvId(id);
  }, []);

  const handleNewConversation = useCallback(() => {
    const newId = `c${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      title: "新对话",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setMessagesMap((prev) => ({ ...prev, [newId]: [] }));
    setActiveConvId(newId);
  }, []);

  const handleSend = useCallback(
    (content: string) => {
      if (isSending) return;

      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        conversationId: activeConvId,
        role: "user",
        content,
        createdAt: new Date().toISOString(),
      };

      setMessagesMap((prev) => ({
        ...prev,
        [activeConvId]: [...(prev[activeConvId] || []), userMsg],
      }));

      // Update conversation title if it's "新对话"
      if (conversations.find((c) => c.id === activeConvId)?.title === "新对话") {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConvId
              ? { ...c, title: content.slice(0, 20) + (content.length > 20 ? "..." : ""), updatedAt: new Date().toISOString() }
              : c
          )
        );
      }

      setIsSending(true);

      // Simulate AI response after 1s delay
      setTimeout(() => {
        const response = getSimulatedResponse(content);
        const assistantMsg: ChatMessage = {
          id: `msg-${Date.now()}-ai`,
          conversationId: activeConvId,
          role: "assistant",
          content: response.content,
          agentTrace: response.agentTrace,
          createdAt: new Date().toISOString(),
        };

        setMessagesMap((prev) => ({
          ...prev,
          [activeConvId]: [...(prev[activeConvId] || []), assistantMsg],
        }));
        setIsSending(false);

        // Auto-show trace for the new assistant message
        onShowTrace(assistantMsg);
        onAssistantMessage?.(assistantMsg);
      }, 1000);
    },
    [activeConvId, conversations, isSending, onShowTrace, onAssistantMessage]
  );

  return (
    <div className="flex h-full">
      {/* Conversation sidebar */}
      <ConversationList
        conversations={conversations}
        activeId={activeConvId}
        onSelect={handleSelectConversation}
        onNew={handleNewConversation}
      />

      {/* Chat area */}
      <div className="flex flex-1 flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {activeMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
                <Bot className="size-8 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  PM Insight Copilot
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  项目管理智能助手，帮您分析风险、检索知识、生成报告
                </p>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                {[
                  "分析智能制造MES项目的风险",
                  "查找银行系统升级案例",
                  "生成本月项目经营概况",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className="rounded-full border border-border bg-card px-4 py-1.5 text-xs text-foreground transition-colors hover:bg-muted hover:border-primary/30"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              {activeMessages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  onShowTrace={onShowTrace}
                />
              ))}
              {isSending && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-border bg-card px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className="size-2 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
                      <div className="size-2 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
                      <div className="size-2 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <ChatInput onSend={handleSend} disabled={isSending} />
      </div>
    </div>
  );
}
