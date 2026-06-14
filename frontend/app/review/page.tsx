"use client";

import { useState } from "react";
import { ReviewRecord } from "@/types";
import { mockReviews } from "@/lib/mock/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewList } from "@/components/review/review-list";
import { ReviewDetail } from "@/components/review/review-detail";
import { ClipboardCheck, Clock, CheckCircle2, XCircle } from "lucide-react";

export default function ReviewPage() {
  const [reviews, setReviews] = useState<ReviewRecord[]>(mockReviews);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedReview = reviews.find((r) => r.id === selectedId) || null;

  const pendingCount = reviews.filter((r) => !r.result).length;
  const approvedCount = reviews.filter((r) => r.result === "approved").length;
  const rejectedCount = reviews.filter((r) => r.result === "rejected").length;

  const handleSelect = (review: ReviewRecord) => {
    setSelectedId(review.id);
  };

  const handleAction = (reviewId: string, result: "approved" | "rejected", comments: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, result, comments: comments || undefined, reviewedAt: new Date().toISOString() }
          : r
      )
    );
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-9 rounded-lg bg-amber-100">
          <ClipboardCheck className="size-5 text-amber-600" />
        </div>
        <div>
          <h1 className="text-xl font-semibold">人工审核中心</h1>
          <p className="text-sm text-muted-foreground">
            审核AI生成的报告，确保输出质量
          </p>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 py-3">
            <div className="flex items-center justify-center size-8 rounded-lg bg-amber-100">
              <Clock className="size-4 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">待审核</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 py-3">
            <div className="flex items-center justify-center size-8 rounded-lg bg-green-100">
              <CheckCircle2 className="size-4 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{approvedCount}</p>
              <p className="text-xs text-muted-foreground">已通过</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 py-3">
            <div className="flex items-center justify-center size-8 rounded-lg bg-red-100">
              <XCircle className="size-4 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{rejectedCount}</p>
              <p className="text-xs text-muted-foreground">已驳回</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Pending review list (60%) */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">待审核列表</CardTitle>
          </CardHeader>
          <CardContent>
            <ReviewList
              reviews={reviews}
              selectedId={selectedId}
              onSelect={handleSelect}
            />
          </CardContent>
        </Card>

        {/* Right: Review detail panel (40%) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">审核详情</CardTitle>
          </CardHeader>
          <CardContent>
            <ReviewDetail review={selectedReview} onAction={handleAction} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
