"use client";

import { useState } from "react";
import { Report } from "@/types";
import { mockReports } from "@/lib/mock/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportGenerator } from "@/components/reports/report-generator";
import { ReportList } from "@/components/reports/report-list";
import { ReportPreview } from "@/components/reports/report-preview";
import { FileText } from "lucide-react";

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>(mockReports);
  const [previewReport, setPreviewReport] = useState<Report | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleViewReport = (report: Report) => {
    setPreviewReport(report);
    setPreviewOpen(true);
  };

  const handleDeleteReport = (reportId: string) => {
    setReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const handleGenerated = () => {
    // In a real app, this would add the new report to the list
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-9 rounded-lg bg-blue-100">
          <FileText className="size-5 text-blue-600" />
        </div>
        <div>
          <h1 className="text-xl font-semibold">报告生成中心</h1>
          <p className="text-sm text-muted-foreground">
            AI智能生成项目报告，支持多种格式导出
          </p>
        </div>
      </div>

      {/* Generator */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">生成新报告</CardTitle>
        </CardHeader>
        <CardContent>
          <ReportGenerator onGenerated={handleGenerated} />
        </CardContent>
      </Card>

      {/* Report List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">报告列表</CardTitle>
        </CardHeader>
        <CardContent>
          <ReportList
            reports={reports}
            onViewReport={handleViewReport}
            onDeleteReport={handleDeleteReport}
          />
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <ReportPreview
        report={previewReport}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />
    </div>
  );
}
