"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { SendHorizontal, Mic } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSend = value.trim().length > 0 && !disabled;

  const handleSend = useCallback(() => {
    if (!canSend) return;
    onSend(value.trim());
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [canSend, onSend, value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    // Auto-grow textarea
    const textarea = e.target;
    textarea.style.height = "auto";
    const maxHeight = 4 * 24; // ~4 rows
    textarea.style.height = Math.min(textarea.scrollHeight, maxHeight) + "px";
  }, []);

  return (
    <div className="flex items-end gap-2 border-t border-border bg-card px-4 py-3">
      {/* Voice button */}
      <Button
        variant="ghost"
        size="icon"
        className="relative shrink-0 text-muted-foreground hover:text-foreground"
        aria-label="语音输入"
      >
        <Mic className="size-5" />
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/20 opacity-0 transition-opacity group-hover:opacity-100" />
      </Button>

      {/* Textarea */}
      <div className="relative flex-1">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="输入问题，如：分析XX项目的风险情况..."
          disabled={disabled}
          rows={1}
          className={cn(
            "w-full resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm",
            "placeholder:text-muted-foreground",
            "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
            "transition-colors",
            "max-h-[96px] overflow-y-auto",
            disabled && "cursor-not-allowed opacity-50"
          )}
        />
      </div>

      {/* Send button */}
      <Button
        onClick={handleSend}
        disabled={!canSend}
        size="icon"
        className={cn(
          "shrink-0 rounded-xl transition-all",
          canSend
            ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/25"
            : "bg-muted text-muted-foreground"
        )}
        aria-label="发送"
      >
        <SendHorizontal className="size-5" />
      </Button>
    </div>
  );
}
