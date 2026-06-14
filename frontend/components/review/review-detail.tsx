"use client";

import { useState } from "react";
import { ReviewRecord } from "@/types";
import { mockReports } from "@/lib/mock/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, XCircle, Clock, User, MessageSquare, FileText } from "lucide-react";

const typeLabels: Record<string, { label: string; className: string }> = {
  diagnosis: { label: "诊断报告", className: "bg-red-100 text-red-700 border-red-200" },
  monthly: { label: "月报", className: "bg-blue-100 text-blue-700 border-blue-200" },
  retrospective: { label: "复盘报告", className: "bg-purple-100 text-purple-700 border-purple-200" },
};

interface ReviewDetailProps {
  review: ReviewRecord | null;
  onAction: (reviewId: string, result: "approved" | "rejected", comments: string) => void;
}

export function ReviewDetail({ review, onAction }: ReviewDetailProps) {
  const [comments, setComments] = useState("");

  if (!review) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-16">
        <FileText className="size-12 mb-3 opacity-30" />
        <p className="text-sm">请从左侧选择待审核项</p>
      </div>
    );
  }

  const report = mockReports.find((r) => r.id === review.reportId);
  const typeConfig = typeLabels[review.reportType];
  const isReviewed = !!review.result;

  const renderMarkdown = (content: string) => {
    return content.split("\n").map((line, i) => {
      if (line.startsWith("## ")) {
        return <h2 key={i} className="text-sm font-semibold mt-3 mb-1">{line.replace("## ", "")}</h2>;
      }
      if (line.startsWith("### ")) {
        return <h3 key={i} className="text-sm font-semibold mt-2 mb-1">{line.replace("### ", "")}</h3>;
      }
      if (line.startsWith("- ")) {
        return <li key={i} className="text-xs text-muted-foreground ml-4">{line.replace("- ", "")}</li>;
      }
      if (line.trim() === "") {
        return <br key={i} />;
      }
      return <p key={i} className="text-xs text-muted-foreground leading-relaxed">{line}</p>;
    });
  };

  const handleApprove = () => {
    onAction(review.id, "approved", comments);
    setComments("");
  };

  const handleReject = () => {
    onAction(review.id, "rejected", comments);
    setComments("");
  };

  return (
    <ScrollArea className="h-[calc(100vh-220px)]">
      <div className="space-y-4 pr-2">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge className={`${typeConfig.className} border text-xs`}>
              {typeConfig.label}
            </Badge>
          </div>
          <h3 className="text-base font-semibold leading-snug">{review.reportTitle}</h3>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <User className="size-3" />
              {review.submittedBy}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {new Date(review.submittedAt).toLocaleString("zh-CN")}
            </span>
          </div>
        </div>

        <Separator />

        {/* Report Content Preview */}
        {report && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-sm font-medium">
              <FileText className="size-4 text-muted-foreground" />
              报告内容预览
            </div>
            <div className="rounded-lg bg-muted/50 p-3 max-h-[300px] overflow-y-auto">
              {renderMarkdown(report.content)}
            </div>
          </div>
        )}

        <Separator />

        {/* Review Form or Result */}
        {!isReviewed ? (
          <div>
            <div className="flex items-center gap-2 mb-3 text-sm font-medium">
              <MessageSquare className="size-4 text-muted-foreground" />
              审核意见
            </div>
            <Textarea
              placeholder="请输入审核意见（可选）..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="min-h-[80px] mb-3"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleApprove}
                className="gap-1.5 bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle2 className="size-4" />
                通过
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                className="gap-1.5"
              >
                <XCircle className="size-4" />
                驳回
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-3 text-sm font-medium">
              审核结果
            </div>
            <div className="rounded-lg border p-3 space-y-2">
              <div className="flex items-center gap-2">
                {review.result === "approved" ? (
                  <Badge className="bg-green-100 text-green-700 border-green-200 border text-xs">
                    <CheckCircle2 className="size-3 mr-1" />
                    已通过
                  </Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-700 border-red-200 border text-xs">
                    <XCircle className="size-3 mr-1" />
                    已驳回
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  审核人: {review.reviewerName}
                </span>
              </div>
              {review.comments && (
                <p className="text-sm text-muted-foreground">{review.comments}</p>
              )}
              {review.reviewedAt && (
                <p className="text-xs text-muted-foreground">
                  审核时间: {new Date(review.reviewedAt).toLocaleString("zh-CN")}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
