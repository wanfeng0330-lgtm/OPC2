"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockProjects } from "@/lib/mock/data";
import type { ProjectStatus, RiskLevel } from "@/types";

const statusConfig: Record<ProjectStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  planning: { label: "规划中", variant: "outline" },
  in_progress: { label: "进行中", variant: "default" },
  on_hold: { label: "暂停", variant: "secondary" },
  completed: { label: "已完成", variant: "outline" },
  cancelled: { label: "已取消", variant: "destructive" },
};

const riskBadgeClass: Record<RiskLevel, string> = {
  5: "bg-red-100 text-red-700",
  4: "bg-orange-100 text-orange-700",
  3: "bg-amber-100 text-amber-700",
  2: "bg-green-100 text-green-700",
  1: "bg-emerald-100 text-emerald-700",
};

const riskLabel: Record<RiskLevel, string> = {
  5: "极高",
  4: "高",
  3: "中",
  2: "较低",
  1: "低",
};

const recentProjects = [...mockProjects]
  .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  .slice(0, 5);

export function RecentProjects() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>最近访问项目</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_120px_80px_120px_80px] gap-4 px-3 py-2 text-xs font-medium text-muted-foreground">
            <span>项目名称</span>
            <span>客户</span>
            <span>状态</span>
            <span>进度</span>
            <span>风险</span>
          </div>
          {recentProjects.map((project) => {
            const status = statusConfig[project.status];
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="grid grid-cols-[1fr_120px_80px_120px_80px] items-center gap-4 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted/50"
              >
                <span className="truncate font-medium">{project.name}</span>
                <span className="truncate text-muted-foreground">
                  {project.client}
                </span>
                <Badge variant={status.variant} className="w-fit text-xs">
                  {status.label}
                </Badge>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {project.progress}%
                  </span>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${riskBadgeClass[project.riskLevel]}`}
                >
                  {riskLabel[project.riskLevel]}
                </span>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
