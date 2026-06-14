"use client";

import { useState, useEffect } from "react";
import { AgentTraceStep, ChatMessage } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
  Workflow,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Brain,
  Search,
  ShieldAlert,
  FileText,
  CheckCircle,
  Clock,
  Users,
  ArrowDownRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AgentTracePanelProps {
  message: ChatMessage | null;
}

const agentConfig: Record<string, { color: string; bgColor: string; borderColor: string; icon: React.ReactNode }> = {
  "需求分析Agent": {
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    icon: <Brain className="size-3.5" />,
  },
  "知识检索Agent": {
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    icon: <Search className="size-3.5" />,
  },
  "风险分析Agent": {
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    icon: <ShieldAlert className="size-3.5" />,
  },
  "报告生成Agent": {
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    icon: <FileText className="size-3.5" />,
  },
  "审核Agent": {
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    icon: <CheckCircle className="size-3.5" />,
  },
};

const defaultAgentConfig = {
  color: "text-slate-600",
  bgColor: "bg-slate-50",
  borderColor: "border-slate-200",
  icon: <Brain className="size-3.5" />,
};

function getAgentConfig(agent: string) {
  return agentConfig[agent] || defaultAgentConfig;
}

function TraceStepCard({
  step,
  index,
  isLast,
}: {
  step: AgentTraceStep;
  index: number;
  isLast: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);
  const config = getAgentConfig(step.agent);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), index * 150);
    return () => clearTimeout(timer);
  }, [index]);

  const timeStr = new Date(step.timestamp).toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div
      className={cn(
        "transition-all duration-500",
        visible ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
      )}
    >
      <div className="flex gap-3">
        {/* Timeline connector */}
        <div className="flex flex-col items-center">
          {/* Dot */}
          <div
            className={cn(
              "z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2",
              config.bgColor,
              config.borderColor,
              config.color
            )}
          >
            {config.icon}
          </div>
          {/* Line */}
          {!isLast && (
            <div className="relative my-1 h-full w-px flex-1">
              <div className="absolute inset-0 bg-gradient-to-b from-border via-border/60 to-transparent" />
              <div
                className="absolute inset-0 animate-pulse bg-gradient-to-b from-primary/40 to-transparent"
                style={{ animationDuration: "2s" }}
              />
            </div>
          )}
        </div>

        {/* Card content */}
        <div className={cn("min-w-0 flex-1 pb-4", isLast && "pb-0")}>
          <div
            className={cn(
              "rounded-lg border bg-card p-3 shadow-sm transition-shadow hover:shadow-md",
              config.borderColor
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge
                  className={cn(
                    "gap-1 rounded-md border-0 text-xs font-medium",
                    config.bgColor,
                    config.color
                  )}
                >
                  {step.agent}
                </Badge>
                <span className="text-sm font-medium text-foreground">
                  {step.action}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="gap-1 rounded-md text-xs">
                  <Clock className="size-3" />
                  {step.duration}s
                </Badge>
                <span className="text-xs text-muted-foreground">{timeStr}</span>
              </div>
            </div>

            {/* Collapsible I/O */}
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 flex w-full items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {expanded ? (
                <ChevronDown className="size-3" />
              ) : (
                <ChevronRight className="size-3" />
              )}
              <span>数据流</span>
            </button>

            {expanded && (
              <div className="mt-2 space-y-2">
                {/* Input */}
                <div className="rounded-md bg-muted/50 p-2">
                  <div className="mb-1 text-xs font-medium text-muted-foreground">
                    Input
                  </div>
                  <div className="text-xs text-foreground break-all">
                    {step.input}
                  </div>
                </div>

                {/* Arrow */}
                <div className="flex justify-center">
                  <ArrowRight className="size-4 rotate-90 text-muted-foreground" />
                </div>

                {/* Output */}
                <div className="rounded-md bg-muted/50 p-2">
                  <div className="mb-1 text-xs font-medium text-muted-foreground">
                    Output
                  </div>
                  <div className="text-xs text-foreground break-all">
                    {step.output}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const agentFlowNodes = [
  { name: "需求分析Agent", desc: "意图识别与任务分解", color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-200", icon: <Brain className="size-4" /> },
  { name: "知识检索Agent", desc: "RAG检索与知识匹配", color: "text-emerald-600", bgColor: "bg-emerald-50", borderColor: "border-emerald-200", icon: <Search className="size-4" /> },
  { name: "风险分析Agent", desc: "风险评估与预警", color: "text-red-600", bgColor: "bg-red-50", borderColor: "border-red-200", icon: <ShieldAlert className="size-4" /> },
  { name: "报告生成Agent", desc: "结构化报告输出", color: "text-purple-600", bgColor: "bg-purple-50", borderColor: "border-purple-200", icon: <FileText className="size-4" /> },
  { name: "审核Agent", desc: "质量审核与校验", color: "text-amber-600", bgColor: "bg-amber-50", borderColor: "border-amber-200", icon: <CheckCircle className="size-4" /> },
];

function DefaultAgentFlow() {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Users className="size-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">多Agent协作引擎</h3>
        <Badge variant="secondary" className="ml-auto gap-1 text-xs">
          5 Agents
        </Badge>
      </div>

      {/* Flow diagram */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {/* User input node */}
          <div className="flex items-center justify-center">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-4 py-2">
              <div className="flex size-6 items-center justify-center rounded-full bg-foreground/10">
                <Users className="size-3 text-foreground" />
              </div>
              <span className="text-sm font-medium text-foreground">用户查询</span>
            </div>
          </div>

          {/* Arrow down */}
          <div className="flex justify-center">
            <ArrowDownRight className="size-5 text-muted-foreground rotate-[135deg]" />
          </div>

          {/* Agent flow - row 1: 需求分析 → 知识检索 → 风险分析 */}
          <div className="flex items-center justify-center gap-2">
            {agentFlowNodes.slice(0, 3).map((node, idx) => (
              <div key={node.name} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border-2 px-4 py-3 shadow-sm transition-shadow hover:shadow-md",
                    node.bgColor,
                    node.borderColor
                  )}
                >
                  <div className={cn("flex size-8 items-center justify-center rounded-full bg-white/80", node.color)}>
                    {node.icon}
                  </div>
                  <span className={cn("text-xs font-semibold", node.color)}>{node.name}</span>
                  <span className="text-[10px] text-muted-foreground">{node.desc}</span>
                </div>
                {idx < 2 && (
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>

          {/* Arrow down from 风险分析 */}
          <div className="flex justify-center">
            <ArrowDownRight className="size-5 text-muted-foreground rotate-[135deg]" />
          </div>

          {/* Agent flow - row 2: 报告生成 → 审核Agent */}
          <div className="flex items-center justify-center gap-2">
            {agentFlowNodes.slice(3).map((node, idx) => (
              <div key={node.name} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border-2 px-4 py-3 shadow-sm transition-shadow hover:shadow-md",
                    node.bgColor,
                    node.borderColor
                  )}
                >
                  <div className={cn("flex size-8 items-center justify-center rounded-full bg-white/80", node.color)}>
                    {node.icon}
                  </div>
                  <span className={cn("text-xs font-semibold", node.color)}>{node.name}</span>
                  <span className="text-[10px] text-muted-foreground">{node.desc}</span>
                </div>
                {idx === 0 && (
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>

          {/* Arrow down */}
          <div className="flex justify-center">
            <ArrowDownRight className="size-5 text-muted-foreground rotate-[135deg]" />
          </div>

          {/* Return to user node */}
          <div className="flex items-center justify-center">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-4 py-2">
              <div className="flex size-6 items-center justify-center rounded-full bg-foreground/10">
                <Users className="size-3 text-foreground" />
              </div>
              <span className="text-sm font-medium text-foreground">返回用户</span>
            </div>
          </div>

          {/* Description */}
          <div className="mt-4 rounded-lg border border-border bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground text-center">
              发送消息后，Agent协作路径将自动显示在此处
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AgentTracePanel({ message }: AgentTracePanelProps) {
  if (!message || !message.agentTrace || message.agentTrace.length === 0) {
    return <DefaultAgentFlow />;
  }

  const totalDuration = message.agentTrace.reduce((sum, s) => sum + s.duration, 0);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Workflow className="size-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Agent执行路径</h3>
        </div>
        <Badge variant="secondary" className="gap-1 text-xs">
          <Clock className="size-3" />
          总耗时 {totalDuration.toFixed(1)}s
        </Badge>
      </div>

      {/* Steps */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-0">
          {message.agentTrace.map((step, index) => (
            <TraceStepCard
              key={`${step.agent}-${step.timestamp}`}
              step={step}
              index={index}
              isLast={index === message.agentTrace!.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
