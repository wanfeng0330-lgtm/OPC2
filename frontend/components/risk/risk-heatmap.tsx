"use client";

import { RiskAssessment } from "@/types";
import { mockProjects } from "@/lib/mock/data";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";

const riskColors: Record<number, string> = {
  1: "#22C55E",
  2: "#86EFAC",
  3: "#F59E0B",
  4: "#F97316",
  5: "#EF4444",
};

const riskLabels: Record<number, string> = {
  1: "低风险",
  2: "较低风险",
  3: "中等风险",
  4: "高风险",
  5: "极高风险",
};

interface RiskHeatmapProps {
  assessments: RiskAssessment[];
}

export function RiskHeatmap({ assessments }: RiskHeatmapProps) {
  const sortedAssessments = [...assessments].sort((a, b) => b.riskLevel - a.riskLevel);

  const getCostUsageRate = (projectName: string) => {
    const project = mockProjects.find((p) => p.name === projectName);
    if (!project || !project.budget) return null;
    return project.spent / project.budget;
  };

  return (
    <TooltipProvider delay={200}>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {sortedAssessments.map((assessment) => {
          const costUsageRate = getCostUsageRate(assessment.projectName);
          const barColor = riskColors[assessment.riskLevel] ?? "#94A3B8";

          return (
            <Tooltip key={assessment.id}>
              <TooltipTrigger>
                <div className="relative flex rounded-lg border border-gray-200 bg-white overflow-hidden cursor-pointer transition-all hover:shadow-md hover:border-gray-300">
                  {/* Left colored bar */}
                  <div
                    className="w-1 shrink-0"
                    style={{ backgroundColor: barColor }}
                  />

                  <div className="flex-1 p-3 min-w-0">
                    {/* Top row: risk level + badge */}
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span
                        className="text-2xl font-bold leading-none"
                        style={{ color: barColor }}
                      >
                        {assessment.riskLevel}
                      </span>
                      <span
                        className="shrink-0 text-[10px] font-medium rounded px-1.5 py-0.5 leading-tight"
                        style={{
                          backgroundColor: `${barColor}18`,
                          color: barColor,
                        }}
                      >
                        {riskLabels[assessment.riskLevel]}
                      </span>
                    </div>

                    {/* Project name */}
                    <h4 className="text-sm font-medium text-gray-900 leading-snug line-clamp-1 mb-2">
                      {assessment.projectName}
                    </h4>

                    {/* Key metrics */}
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>
                        成本使用率{" "}
                        <span className="font-medium text-gray-700">
                          {costUsageRate !== null
                            ? `${(costUsageRate * 100).toFixed(0)}%`
                            : "-"}
                        </span>
                      </span>
                      <span>
                        周期使用率{" "}
                        <span className="font-medium text-gray-700">
                          {assessment.scheduleDelay > 0
                            ? `+${assessment.scheduleDelay}天`
                            : `${assessment.scheduleDelay}天`}
                        </span>
                      </span>
                      <span>
                        质量问题{" "}
                        <span className="font-medium text-gray-700">
                          {assessment.qualityIssues}个
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <div className="space-y-1 text-xs">
                  <p className="font-medium text-sm">{assessment.projectName}</p>
                  <p>
                    风险等级: {assessment.riskLevel}级 - {riskLabels[assessment.riskLevel]}
                  </p>
                  <p>成本使用率: {costUsageRate !== null ? `${(costUsageRate * 100).toFixed(1)}%` : "-"}</p>
                  <p>预算偏差: {(assessment.budgetDeviation * 100).toFixed(1)}%</p>
                  <p>成本超支: {(assessment.costOverrun * 100).toFixed(1)}%</p>
                  <p>进度延期: {assessment.scheduleDelay}天</p>
                  <p>质量问题: {assessment.qualityIssues}个</p>
                </div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
