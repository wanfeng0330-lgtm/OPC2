"use client";

import { ReviewRecord } from "@/types";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const urgencyConfig: Record<string, { label: string; className: string; borderClass: string }> = {
  high: { label: "紧急", className: "bg-red-100 text-red-700 border-red-200", borderClass: "border-l-red-500" },
  medium: { label: "一般", className: "bg-amber-100 text-amber-700 border-amber-200", borderClass: "border-l-amber-500" },
  low: { label: "低优", className: "bg-blue-100 text-blue-700 border-blue-200", borderClass: "border-l-blue-500" },
};

const typeLabels: Record<string, { label: string; className: string }> = {
  diagnosis: { label: "诊断报告", className: "bg-red-50 text-red-600 border-red-100" },
  monthly: { label: "月报", className: "bg-blue-50 text-blue-600 border-blue-100" },
  retrospective: { label: "复盘报告", className: "bg-purple-50 text-purple-600 border-purple-100" },
};

interface ReviewListProps {
  reviews: ReviewRecord[];
  selectedId: string | null;
  onSelect: (review: ReviewRecord) => void;
}

export function ReviewList({ reviews, selectedId, onSelect }: ReviewListProps) {
  const sorted = [...reviews].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.urgency] - order[b.urgency];
  });

  return (
    <ScrollArea className="h-[calc(100vh-220px)]">
      <div className="space-y-2 pr-2">
        {sorted.map((review) => {
          const urgency = urgencyConfig[review.urgency];
          const typeConfig = typeLabels[review.reportType];
          const isSelected = selectedId === review.id;
          const isReviewed = !!review.result;

          return (
            <div
              key={review.id}
              className={`rounded-lg border border-l-4 ${urgency.borderClass} p-3 cursor-pointer transition-all hover:bg-muted/30 ${
                isSelected ? "bg-muted/50 border-r-primary/30" : ""
              } ${isReviewed ? "opacity-60" : ""}`}
              onClick={() => onSelect(review)}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Badge className={`${urgency.className} border text-[10px] px-1.5 py-0 h-4`}>
                  {urgency.label}
                </Badge>
                <Badge className={`${typeConfig.className} border text-[10px] px-1.5 py-0 h-4`}>
                  {typeConfig.label}
                </Badge>
                {isReviewed && (
                  <Badge
                    className={`text-[10px] px-1.5 py-0 h-4 border ${
                      review.result === "approved"
                        ? "bg-green-100 text-green-700 border-green-200"
                        : "bg-red-100 text-red-700 border-red-200"
                    }`}
                  >
                    {review.result === "approved" ? "已通过" : "已驳回"}
                  </Badge>
                )}
              </div>
              <h4 className="text-sm font-medium line-clamp-2 leading-snug">
                {review.reportTitle}
              </h4>
              <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                <span>提交者: {review.submittedBy}</span>
                <span>|</span>
                <span>
                  {new Date(review.submittedAt).toLocaleString("zh-CN", {
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
