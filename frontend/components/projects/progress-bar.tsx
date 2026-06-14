"use client"

import { cn } from "@/lib/utils"

interface ProgressBarProps {
  value: number
  color?: string
  className?: string
}

export function ProgressBar({ value, color, className }: ProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value))
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${clampedValue}%`,
            backgroundColor: color || "hsl(var(--primary))",
          }}
        />
      </div>
      <span className="text-xs text-muted-foreground tabular-nums w-10 text-right">
        {clampedValue}%
      </span>
    </div>
  )
}
