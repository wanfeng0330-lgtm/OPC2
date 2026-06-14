"use client"

import { Badge } from "@/components/ui/badge"
import type { RiskLevel } from "@/types"

const riskConfig: Record<RiskLevel, { label: string; className: string }> = {
  1: { label: "1级-低风险", className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-transparent" },
  2: { label: "2级-较低风险", className: "bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-400 border-transparent" },
  3: { label: "3级-中等风险", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-transparent" },
  4: { label: "4级-高风险", className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-transparent" },
  5: { label: "5级-极高风险", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-transparent" },
}

export function RiskLevelBadge({ level }: { level: RiskLevel }) {
  const config = riskConfig[level]
  return (
    <Badge className={config.className}>
      {config.label}
    </Badge>
  )
}
