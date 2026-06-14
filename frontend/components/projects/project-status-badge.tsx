"use client"

import { Badge } from "@/components/ui/badge"
import type { ProjectStatus } from "@/types"

const statusConfig: Record<ProjectStatus, { label: string; className: string }> = {
  planning: { label: "规划中", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-transparent" },
  in_progress: { label: "进行中", className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-transparent" },
  on_hold: { label: "暂停", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-transparent" },
  completed: { label: "已完成", className: "bg-gray-100 text-gray-600 dark:bg-gray-800/30 dark:text-gray-400 border-transparent" },
  cancelled: { label: "已取消", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-transparent" },
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const config = statusConfig[status]
  return (
    <Badge className={config.className}>
      {config.label}
    </Badge>
  )
}
