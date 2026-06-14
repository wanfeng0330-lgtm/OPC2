"use client";

import { mockRiskAssessments } from "@/lib/mock/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RiskHeatmap } from "@/components/risk/risk-heatmap";
import { RiskTrendChart } from "@/components/risk/risk-trend-chart";
import { FactorContributionChart } from "@/components/risk/factor-contribution-chart";
import { RiskAlertCard } from "@/components/risk/risk-alert-card";
import { ShieldAlert, TrendingUp, BarChart3, AlertTriangle } from "lucide-react";

export default function RiskPage() {
  const sortedAssessments = [...mockRiskAssessments].sort(
    (a, b) => b.riskLevel - a.riskLevel
  );

  const highestRisk = sortedAssessments[0];

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-9 rounded-lg bg-red-100">
          <ShieldAlert className="size-5 text-red-600" />
        </div>
        <div>
          <h1 className="text-xl font-semibold">风险分析中心</h1>
          <p className="text-sm text-muted-foreground">
            实时监控项目风险，智能预警与决策支持
          </p>
        </div>
      </div>

      {/* Section 1: Risk Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldAlert className="size-4 text-red-500" />
            风险热力图
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RiskHeatmap assessments={mockRiskAssessments} />
        </CardContent>
      </Card>

      {/* Section 2 & 3: Trend + Factor Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="size-4 text-blue-500" />
              风险趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RiskTrendChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="size-4 text-amber-500" />
              风险因素贡献分析
              {highestRisk && (
                <Badge variant="outline" className="text-xs font-normal ml-1">
                  {highestRisk.projectName}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {highestRisk && <FactorContributionChart assessment={highestRisk} />}
          </CardContent>
        </Card>
      </div>

      {/* Section 4: Risk Alert List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="size-4 text-orange-500" />
            风险预警列表
            <Badge variant="destructive" className="text-xs ml-1">
              {sortedAssessments.filter((a) => a.riskLevel >= 4).length} 项高风险
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {sortedAssessments.map((assessment) => (
            <RiskAlertCard key={assessment.id} assessment={assessment} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
