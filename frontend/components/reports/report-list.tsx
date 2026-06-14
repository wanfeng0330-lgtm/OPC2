"use client";

import { Report, ReportStatus, ReportType } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Eye, Trash2, MoreHorizontal, FileText, FileSpreadsheet, File } from "lucide-react";

const typeLabels: Record<ReportType, { label: string; className: string }> = {
  diagnosis: { label: "诊断报告", className: "bg-red-100 text-red-700 border-red-200" },
  monthly: { label: "月报", className: "bg-blue-100 text-blue-700 border-blue-200" },
  retrospective: { label: "复盘报告", className: "bg-purple-100 text-purple-700 border-purple-200" },
};

const statusLabels: Record<ReportStatus, { label: string; className: string }> = {
  draft: { label: "草稿", className: "bg-gray-100 text-gray-600 border-gray-200" },
  pending_review: { label: "待审核", className: "bg-amber-100 text-amber-700 border-amber-200" },
  approved: { label: "已通过", className: "bg-green-100 text-green-700 border-green-200" },
  rejected: { label: "已驳回", className: "bg-red-100 text-red-700 border-red-200" },
};

interface ReportListProps {
  reports: Report[];
  onViewReport: (report: Report) => void;
  onDeleteReport: (reportId: string) => void;
}

export function ReportList({ reports, onViewReport, onDeleteReport }: ReportListProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>报告标题</TableHead>
          <TableHead>项目</TableHead>
          <TableHead>类型</TableHead>
          <TableHead>状态</TableHead>
          <TableHead>生成时间</TableHead>
          <TableHead className="text-right">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {reports.map((report) => {
          const typeConfig = typeLabels[report.type];
          const statusConfig = statusLabels[report.status];
          return (
            <TableRow key={report.id}>
              <TableCell className="font-medium max-w-[280px]">
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{report.title}</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {report.projectName}
              </TableCell>
              <TableCell>
                <Badge className={`${typeConfig.className} border text-xs`}>
                  {typeConfig.label}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className={`${statusConfig.className} border text-xs`}>
                  {statusConfig.label}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground text-xs">
                {new Date(report.createdAt).toLocaleString("zh-CN", {
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="xs" onClick={() => onViewReport(report)}>
                    <Eye className="size-3.5" />
                    查看
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
                      <MoreHorizontal className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <File className="size-4" />
                        导出 PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FileText className="size-4" />
                        导出 Word
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FileSpreadsheet className="size-4" />
                        导出 Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => onDeleteReport(report.id)}
                      >
                        <Trash2 className="size-4" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
