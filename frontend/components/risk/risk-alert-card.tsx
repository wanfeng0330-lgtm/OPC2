"use client";

import { useState } from "react";
import { RiskAssessment } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { FactorContributionChart } from "@/components/risk/factor-contribution-chart";
import { ChevronDown, ChevronUp, AlertTriangle, FileText, Lightbulb } from "lucide-react";

const riskBadgeConfig: Record<number, { label: string; className: string }> = {
  1: { label: "1级-低风险", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  2: { label: "2级-较低风险", className: "bg-green-100 text-green-700 border-green-200" },
  3: { label: "3级-中等风险", className: "bg-amber-100 text-amber-700 border-amber-200" },
  4: { label: "4级-高风险", className: "bg-orange-100 text-orange-700 border-orange-200" },
  5: { label: "5级-极高风险", className: "bg-red-100 text-red-700 border-red-200" },
};

interface RiskAlertCardProps {
  assessment: RiskAssessment;
}

export function RiskAlertCard({ assessment }: RiskAlertCardProps) {
  const [expanded, setExpanded] = useState(false);
  const config = riskBadgeConfig[assessment.riskLevel];

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <Badge className={`${config.className} border text-xs font-medium shrink-0`}>
          {config.label}
        </Badge>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium truncate">{assessment.projectName}</h4>
          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
            {assessment.analysis.slice(0, 60)}...
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="outline" className="text-xs">
            <Lightbulb className="size-3 mr-1" />
            {assessment.suggestions.length}条建议
          </Badge>
          <Button variant="ghost" size="icon-xs">
            {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border">
          <div className="p-4 space-y-4">
            {/* Analysis */}
            <div>
              <div className="flex items-center gap-2 mb-2 text-sm font-medium">
                <AlertTriangle className="size-4 text-orange-500" />
                风险分析
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed pl-6">
                {assessment.analysis}
              </p>
            </div>

            <Separator />

            {/* Factor Contributions */}
            <div>
              <div className="flex items-center gap-2 mb-3 text-sm font-medium">
                风险因素贡献分析
              </div>
              <FactorContributionChart assessment={assessment} />
              <div className="mt-3 space-y-2">
                {assessment.factorContributions.map((fc) => (
                  <div key={fc.factor} className="flex items-start gap-2 text-xs pl-2">
                    <span className="font-medium min-w-[56px]">{fc.factor}</span>
                    <span className="text-muted-foreground">{fc.description}</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Suggestions */}
            <div>
              <div className="flex items-center gap-2 mb-2 text-sm font-medium">
                <Lightbulb className="size-4 text-amber-500" />
                建议措施
              </div>
              <ul className="space-y-1.5 pl-6">
                {assessment.suggestions.map((suggestion, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary font-medium shrink-0">{idx + 1}.</span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <Button size="sm" className="gap-1.5">
                <FileText className="size-3.5" />
                生成风险报告
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
