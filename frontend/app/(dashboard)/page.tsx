"use client";

import { KPICards } from "@/components/dashboard/kpi-cards";
import { CostTrendChart } from "@/components/dashboard/cost-trend-chart";
import { RiskDistributionChart } from "@/components/dashboard/risk-distribution-chart";
import { IndustryChart } from "@/components/dashboard/industry-chart";
import { AlertList } from "@/components/dashboard/alert-list";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentProjects } from "@/components/dashboard/recent-projects";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">企业经营驾驶舱</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          实时掌握项目经营全貌，智能预警驱动决策
        </p>
      </div>

      {/* Row 1: KPI Cards */}
      <KPICards />

      {/* Row 2: Cost Trend (2/3) + Risk Distribution (1/3) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CostTrendChart />
        </div>
        <div>
          <RiskDistributionChart />
        </div>
      </div>

      {/* Row 3: Industry (1/3) + Alert (1/3) + Quick Actions (1/3) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <IndustryChart />
        <AlertList />
        <QuickActions />
      </div>

      {/* Row 4: Recent Projects (full width) */}
      <RecentProjects />
    </div>
  );
}
