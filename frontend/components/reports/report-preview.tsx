"use client";

import { Report, ReportType } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Download } from "lucide-react";

const typeLabels: Record<ReportType, { label: string; className: string }> = {
  diagnosis: { label: "诊断报告", className: "bg-red-100 text-red-700 border-red-200" },
  monthly: { label: "月报", className: "bg-blue-100 text-blue-700 border-blue-200" },
  retrospective: { label: "复盘报告", className: "bg-purple-100 text-purple-700 border-purple-200" },
};

interface ReportPreviewProps {
  report: Report | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReportPreview({ report, open, onOpenChange }: ReportPreviewProps) {
  if (!report) return null;

  const typeConfig = typeLabels[report.type];

  const renderMarkdown = (content: string) => {
    return content.split("\n").map((line, i) => {
      if (line.startsWith("## ")) {
        return <h2 key={i} className="text-base font-semibold mt-4 mb-2">{line.replace("## ", "")}</h2>;
      }
      if (line.startsWith("### ")) {
        return <h3 key={i} className="text-sm font-semibold mt-3 mb-1">{line.replace("### ", "")}</h3>;
      }
      if (line.startsWith("- ")) {
        return <li key={i} className="text-sm text-muted-foreground ml-4">{line.replace("- ", "")}</li>;
      }
      if (line.trim() === "") {
        return <br key={i} />;
      }
      return <p key={i} className="text-sm text-muted-foreground leading-relaxed">{line}</p>;
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge className={`${typeConfig.className} border text-xs`}>
              {typeConfig.label}
            </Badge>
          </div>
          <DialogTitle className="text-left">{report.title}</DialogTitle>
          <DialogDescription className="text-left">
            {report.projectName} | 生成于 {new Date(report.createdAt).toLocaleString("zh-CN")}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[55vh] pr-2">
          <div className="rounded-lg bg-muted/50 p-4 mt-2">
            {renderMarkdown(report.content)}
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download className="size-3.5" />
            导出PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
