"use client";

import { ChatMessage } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { GitBranch } from "lucide-react";

interface MessageBubbleProps {
  message: ChatMessage;
  onShowTrace?: (message: ChatMessage) => void;
}

const agentDotColors: Record<string, string> = {
  "需求分析Agent": "bg-blue-500",
  "知识检索Agent": "bg-emerald-500",
  "风险分析Agent": "bg-red-500",
  "报告生成Agent": "bg-purple-500",
  "审核Agent": "bg-amber-500",
};

function AgentTraceIndicator({ trace }: { trace: ChatMessage["agentTrace"] }) {
  if (!trace || trace.length === 0) return null;

  return (
    <div className="flex items-center gap-1">
      {trace.map((step, idx) => (
        <div key={`${step.agent}-${idx}`} className="flex items-center gap-1">
          <div
            className={cn(
              "size-2 rounded-full",
              agentDotColors[step.agent] || "bg-slate-400"
            )}
            title={step.agent}
          />
          {idx < trace.length - 1 && (
            <div className="h-px w-2 bg-border" />
          )}
        </div>
      ))}
    </div>
  );
}

function renderMarkdown(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;
  let inTable = false;
  let tableRows: string[][] = [];
  let tableHeaders: string[] = [];

  while (i < lines.length) {
    const line = lines[i];

    // Table detection
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      if (!inTable) {
        inTable = true;
        tableHeaders = line.split("|").filter((c) => c.trim() !== "").map((c) => c.trim());
        i++;
        // Skip separator row
        if (i < lines.length && lines[i].match(/^\|[\s\-:|]+\|$/)) {
          i++;
        }
        continue;
      } else {
        const cells = line.split("|").filter((c) => c.trim() !== "").map((c) => c.trim());
        tableRows.push(cells);
        i++;
        // Check if next line is still table
        if (i >= lines.length || !lines[i].trim().startsWith("|")) {
          // Render table
          elements.push(
            <div key={`table-${i}`} className="my-3 overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    {tableHeaders.map((h, hi) => (
                      <th key={hi} className="px-3 py-2 text-left font-medium text-foreground">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row, ri) => (
                    <tr key={ri} className="border-b border-border last:border-0">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3 py-2 text-foreground">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          inTable = false;
          tableHeaders = [];
          tableRows = [];
        }
        continue;
      }
    } else if (inTable) {
      // End of table
      elements.push(
        <div key={`table-${i}`} className="my-3 overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {tableHeaders.map((h, hi) => (
                  <th key={hi} className="px-3 py-2 text-left font-medium text-foreground">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, ri) => (
                <tr key={ri} className="border-b border-border last:border-0">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-foreground">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      inTable = false;
      tableHeaders = [];
      tableRows = [];
    }

    // Empty line
    if (line.trim() === "") {
      elements.push(<div key={i} className="h-2" />);
      i++;
      continue;
    }

    // Horizontal rule
    if (line.trim().match(/^---+$/)) {
      elements.push(<hr key={i} className="my-3 border-border" />);
      i++;
      continue;
    }

    // Headers
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={i} className="mt-4 mb-2 text-base font-semibold text-foreground">
          {renderInline(line.slice(4))}
        </h3>
      );
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      elements.push(
        <h2 key={i} className="mt-4 mb-2 text-lg font-semibold text-foreground">
          {renderInline(line.slice(3))}
        </h2>
      );
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      elements.push(
        <h1 key={i} className="mt-4 mb-2 text-xl font-bold text-foreground">
          {renderInline(line.slice(2))}
        </h1>
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      elements.push(
        <blockquote key={i} className="my-2 border-l-3 border-primary/40 pl-3 py-1 text-sm text-muted-foreground italic bg-primary/5 rounded-r-md">
          {renderInline(line.slice(2))}
        </blockquote>
      );
      i++;
      continue;
    }

    // Unordered list
    if (line.match(/^- /)) {
      const listItems: React.ReactNode[] = [];
      while (i < lines.length && lines[i].match(/^- /)) {
        listItems.push(
          <li key={i} className="ml-4 list-disc text-foreground">
            {renderInline(lines[i].slice(2))}
          </li>
        );
        i++;
      }
      elements.push(<ul key={`ul-${i}`} className="my-1 space-y-0.5">{listItems}</ul>);
      continue;
    }

    // Ordered list
    if (line.match(/^\d+\. /)) {
      const listItems: React.ReactNode[] = [];
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        const text = lines[i].replace(/^\d+\. /, "");
        listItems.push(
          <li key={i} className="ml-4 list-decimal text-foreground">
            {renderInline(text)}
          </li>
        );
        i++;
      }
      elements.push(<ol key={`ol-${i}`} className="my-1 space-y-0.5">{listItems}</ol>);
      continue;
    }

    // Paragraph
    elements.push(
      <p key={i} className="text-foreground leading-relaxed">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return elements;
}

function renderInline(text: string): React.ReactNode {
  // Bold
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export function MessageBubble({ message, onShowTrace }: MessageBubbleProps) {
  const isUser = message.role === "user";

  const timeStr = new Date(message.createdAt).toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn("flex w-full gap-3", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3",
          isUser
            ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white"
            : "bg-card border border-border text-foreground"
        )}
      >
        {/* Content */}
        <div className={cn("text-sm", isUser ? "" : "space-y-1")}>
          {isUser ? message.content : renderMarkdown(message.content)}
        </div>

        {/* Footer */}
        <div
          className={cn(
            "mt-2 flex items-center gap-2",
            isUser ? "justify-end" : "justify-between"
          )}
        >
          <span
            className={cn(
              "text-xs",
              isUser ? "text-blue-100" : "text-muted-foreground"
            )}
          >
            {timeStr}
          </span>
          {!isUser && message.agentTrace && message.agentTrace.length > 0 && (
            <div className="flex items-center gap-2">
              <AgentTraceIndicator trace={message.agentTrace} />
              {onShowTrace && (
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => onShowTrace(message)}
                  className="gap-1 text-xs text-muted-foreground hover:text-primary"
                >
                  <GitBranch className="size-3" />
                  查看Agent路径
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
