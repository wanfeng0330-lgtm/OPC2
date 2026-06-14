"use client";

import { useState } from "react";
import { ReportType } from "@/types";
import { mockProjects } from "@/lib/mock/data";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Sparkles, Loader2 } from "lucide-react";

const reportTypeLabels: Record<ReportType, string> = {
  diagnosis: "诊断报告",
  monthly: "月报",
  retrospective: "复盘报告",
};

interface ReportGeneratorProps {
  onGenerated: () => void;
}

export function ReportGenerator({ onGenerated }: ReportGeneratorProps) {
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedType, setSelectedType] = useState<ReportType | "">("");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleGenerate = () => {
    if (!selectedProject || !selectedType) return;

    setGenerating(true);
    setProgress(0);

    const steps = [
      { delay: 500, value: 15 },
      { delay: 1000, value: 35 },
      { delay: 800, value: 55 },
      { delay: 1200, value: 75 },
      { delay: 600, value: 90 },
      { delay: 400, value: 100 },
    ];

    let totalDelay = 0;
    steps.forEach((step) => {
      totalDelay += step.delay;
      setTimeout(() => {
        setProgress(step.value);
      }, totalDelay);
    });

    setTimeout(() => {
      setGenerating(false);
      setProgress(0);
      onGenerated();
    }, totalDelay + 300);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">选择项目</label>
          <Select value={selectedProject} onValueChange={(v) => setSelectedProject(v ?? "")}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="请选择项目" />
            </SelectTrigger>
            <SelectContent>
              {mockProjects
                .filter((p) => p.status !== "cancelled")
                .map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">报告类型</label>
          <Select value={selectedType} onValueChange={(v) => setSelectedType((v ?? "diagnosis") as ReportType)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="请选择类型" />
            </SelectTrigger>
            <SelectContent>
              {(Object.entries(reportTypeLabels) as [ReportType, string][]).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={!selectedProject || !selectedType || generating}
          className="gap-1.5"
        >
          {generating ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {generating ? "生成中..." : "AI生成报告"}
        </Button>
      </div>

      {generating && (
        <div className="space-y-2">
          <Progress value={progress}>
            <ProgressLabel>AI正在分析项目数据并生成报告...</ProgressLabel>
            <ProgressValue>{(formattedValue) => `${formattedValue}%`}</ProgressValue>
          </Progress>
        </div>
      )}
    </div>
  );
}
