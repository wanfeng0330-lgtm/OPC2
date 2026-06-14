"use client"

import { useMemo } from "react"
import type { ProjectMilestone } from "@/types"

interface GanttChartProps {
  milestones: ProjectMilestone[]
}

const statusColors: Record<string, string> = {
  completed: "#22C55E",
  in_progress: "#3B82F6",
  overdue: "#EF4444",
  pending: "#9CA3AF",
}

export function GanttChart({ milestones }: GanttChartProps) {
  const { tasks, dateRange } = useMemo(() => {
    if (milestones.length === 0) {
      return { tasks: [], dateRange: { start: new Date(), end: new Date() }, totalDays: 1 }
    }

    const sorted = [...milestones].sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    )

    const firstDate = new Date(sorted[0].dueDate)
    const lastDate = new Date(sorted[sorted.length - 1].dueDate)

    // Add padding before first and after last
    const start = new Date(firstDate)
    start.setDate(start.getDate() - 14)
    const end = new Date(lastDate)
    end.setDate(end.getDate() + 14)

    const totalMs = end.getTime() - start.getTime()
    const totalDays = Math.max(1, Math.ceil(totalMs / (1000 * 60 * 60 * 24)))

    // Create tasks from milestones with estimated start/end dates
    const tasks = sorted.map((milestone, index) => {
      const dueDate = new Date(milestone.dueDate)
      const startDate = new Date(dueDate)

      if (milestone.status === "completed" && milestone.actualDate) {
        const actual = new Date(milestone.actualDate)
        const duration = Math.max(7, Math.ceil((actual.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)))
        startDate.setDate(startDate.getDate() - duration)
      } else {
        // Estimate duration based on position
        const duration = index === 0 ? 14 : Math.max(7, Math.ceil(totalDays / (sorted.length + 1)))
        startDate.setDate(startDate.getDate() - duration)
      }

      return {
        id: milestone.id,
        name: milestone.name,
        status: milestone.status,
        startDate,
        endDate: milestone.status === "completed" && milestone.actualDate
          ? new Date(milestone.actualDate)
          : dueDate,
        isMilestone: false,
      }
    })

    return { tasks, dateRange: { start, end } }
  }, [milestones])

  const today = new Date()
  const todayOffset = Math.max(0, (today.getTime() - dateRange.start.getTime()) / (dateRange.end.getTime() - dateRange.start.getTime()) * 100)

  // Generate month labels for the date axis
  const monthLabels = useMemo(() => {
    const labels: { label: string; offset: number }[] = []
    const current = new Date(dateRange.start)
    current.setDate(1) // Start of month

    while (current <= dateRange.end) {
      const offset = ((current.getTime() - dateRange.start.getTime()) / (dateRange.end.getTime() - dateRange.start.getTime())) * 100
      if (offset >= 0 && offset <= 100) {
        labels.push({
          label: `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}`,
          offset,
        })
      }
      current.setMonth(current.getMonth() + 1)
    }
    return labels
  }, [dateRange])

  if (milestones.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        暂无里程碑数据
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Date axis */}
      <div className="flex border-b bg-muted/30">
        <div className="w-48 shrink-0 px-3 py-2 text-xs font-medium text-muted-foreground border-r">
          任务名称
        </div>
        <div className="flex-1 relative h-8">
          {monthLabels.map((m, i) => (
            <div
              key={i}
              className="absolute top-0 h-full flex items-center text-xs text-muted-foreground border-l px-1"
              style={{ left: `${m.offset}%` }}
            >
              {m.label}
            </div>
          ))}
        </div>
      </div>

      {/* Task rows */}
      <div className="divide-y">
        {tasks.map((task) => {
          const startOffset = ((task.startDate.getTime() - dateRange.start.getTime()) / (dateRange.end.getTime() - dateRange.start.getTime())) * 100
          const endOffset = ((task.endDate.getTime() - dateRange.start.getTime()) / (dateRange.end.getTime() - dateRange.start.getTime())) * 100
          const width = Math.max(1, endOffset - startOffset)

          return (
            <div key={task.id} className="flex hover:bg-muted/20 transition-colors">
              <div className="w-48 shrink-0 px-3 py-2.5 text-sm truncate border-r flex items-center">
                {task.name}
              </div>
              <div className="flex-1 relative h-10">
                {/* Grid lines */}
                {monthLabels.map((m, i) => (
                  <div
                    key={i}
                    className="absolute top-0 h-full border-l border-muted/50"
                    style={{ left: `${m.offset}%` }}
                  />
                ))}
                {/* Task bar */}
                <div
                  className="absolute top-2 h-6 rounded-sm flex items-center px-1.5 text-[10px] text-white font-medium overflow-hidden"
                  style={{
                    left: `${Math.max(0, startOffset)}%`,
                    width: `${width}%`,
                    backgroundColor: statusColors[task.status] || statusColors.pending,
                    minWidth: "4px",
                  }}
                >
                  {width > 8 && task.name.length > 0 && (
                    <span className="truncate">{task.name}</span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Milestone markers */}
      <div className="flex border-t bg-muted/20">
        <div className="w-48 shrink-0 px-3 py-2 text-xs font-medium text-muted-foreground border-r">
          里程碑
        </div>
        <div className="flex-1 relative h-8">
          {monthLabels.map((m, i) => (
            <div
              key={i}
              className="absolute top-0 h-full border-l border-muted/50"
              style={{ left: `${m.offset}%` }}
            />
          ))}
          {milestones.map((ms) => {
            const offset = ((new Date(ms.dueDate).getTime() - dateRange.start.getTime()) / (dateRange.end.getTime() - dateRange.start.getTime())) * 100
            return (
              <div
                key={ms.id}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
                style={{ left: `${offset}%` }}
                title={`${ms.name} - ${ms.dueDate}`}
              >
                <div
                  className="w-3 h-3 rotate-45 border-2 border-white shadow-sm"
                  style={{ backgroundColor: statusColors[ms.status] || statusColors.pending }}
                />
              </div>
            )
          })}
        </div>
      </div>

      {/* Today line */}
      {todayOffset >= 0 && todayOffset <= 100 && (
        <div className="flex">
          <div className="w-48 shrink-0 border-r" />
          <div className="flex-1 relative">
            {monthLabels.map((m, i) => (
              <div
                key={i}
                className="absolute top-0 h-full border-l border-muted/50"
                style={{ left: `${m.offset}%` }}
              />
            ))}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
              style={{ left: `${todayOffset}%` }}
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-red-500 font-medium whitespace-nowrap">
                今天
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
