"use client";

import { Building2, Activity, AlertTriangle, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { mockDashboardKPI } from "@/lib/mock/data";

const kpiConfig = [
  {
    label: "项目总数",
    key: "totalProjects" as const,
    icon: Building2,
    color: "bg-blue-500",
    iconColor: "text-blue-500",
    trend: "+2",
    trendLabel: "较上月",
  },
  {
    label: "进行中项目",
    key: "activeProjects" as const,
    icon: Activity,
    color: "bg-green-500",
    iconColor: "text-green-500",
    trend: "+1",
    trendLabel: "较上月",
  },
  {
    label: "高风险项目",
    key: "highRiskProjects" as const,
    icon: AlertTriangle,
    color: "bg-red-500",
    iconColor: "text-red-500",
    trend: "+1",
    trendLabel: "较上月",
    pulse: true,
  },
  {
    label: "平均利润率",
    key: "avgProfitRate" as const,
    icon: TrendingUp,
    color: "bg-amber-500",
    iconColor: "text-amber-500",
    trend: "-1.2%",
    trendLabel: "较上月",
    suffix: "%",
  },
];

export function KPICards() {
  const kpi = mockDashboardKPI;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpiConfig.map((item) => {
        const Icon = item.icon;
        const value = kpi[item.key];
        const isNegativeTrend = item.trend.startsWith("-");

        return (
          <Card key={item.key} className="relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${item.color}/10`}
                >
                  <Icon className={`h-5 w-5 ${item.iconColor}`} />
                </div>
                {item.pulse && (
                  <span className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
                  </span>
                )}
              </div>
              <div className="mt-3">
                <p className="text-2xl font-bold tracking-tight">
                  {typeof value === "number" && item.suffix
                    ? `${value}${item.suffix}`
                    : value}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {item.label}
                </p>
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs">
                <span
                  className={
                    isNegativeTrend ? "text-red-500" : "text-green-500"
                  }
                >
                  {isNegativeTrend ? "↓" : "↑"}
                  {item.trend.replace(/[+-]/, "")}
                </span>
                <span className="text-muted-foreground">{item.trendLabel}</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
