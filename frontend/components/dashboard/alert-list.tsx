"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { mockRiskAssessments } from "@/lib/mock/data";
import type { RiskLevel } from "@/types";

const riskLevelConfig: Record<
  RiskLevel,
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  5: { label: "极高", color: "text-red-700", bgColor: "bg-red-100", borderColor: "border-l-red-500" },
  4: { label: "高", color: "text-orange-700", bgColor: "bg-orange-100", borderColor: "border-l-orange-500" },
  3: { label: "中", color: "text-amber-700", bgColor: "bg-amber-100", borderColor: "border-l-amber-500" },
  2: { label: "较低", color: "text-green-700", bgColor: "bg-green-100", borderColor: "border-l-green-500" },
  1: { label: "低", color: "text-emerald-700", bgColor: "bg-emerald-100", borderColor: "border-l-emerald-500" },
};

const topRisks = [...mockRiskAssessments]
  .sort((a, b) => b.riskLevel - a.riskLevel)
  .slice(0, 3);

export function AlertList() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>实时预警</CardTitle>
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {topRisks.map((risk) => {
          const config = riskLevelConfig[risk.riskLevel];
          const isUrgent = risk.riskLevel >= 4;

          return (
            <div
              key={risk.id}
              className={`rounded-lg border border-l-4 bg-white p-3 ${isUrgent ? config.borderColor : "border-l-transparent"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${config.bgColor} ${config.color}`}
                    >
                      {config.label}风险
                    </span>
                    <Link
                      href={`/projects/${risk.projectId}`}
                      className="truncate text-sm font-medium hover:text-primary hover:underline"
                    >
                      {risk.projectName}
                    </Link>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                    {risk.analysis}
                  </p>
                </div>
              </div>
              <div className="mt-2 flex justify-end">
                <Link
                  href={`/projects/${risk.projectId}`}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  查看详情 →
                </Link>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
