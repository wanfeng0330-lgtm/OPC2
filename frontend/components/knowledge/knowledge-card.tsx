"use client";

import { KnowledgeItem, KnowledgeType } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";

const typeConfig: Record<KnowledgeType, { label: string; className: string }> = {
  case: { label: "案例", className: "bg-blue-100 text-blue-700 border-blue-200" },
  sop: { label: "SOP", className: "bg-green-100 text-green-700 border-green-200" },
  rule: { label: "规则", className: "bg-amber-100 text-amber-700 border-amber-200" },
  template: { label: "模板", className: "bg-purple-100 text-purple-700 border-purple-200" },
};

interface KnowledgeCardProps {
  item: KnowledgeItem;
  onViewDetail: (item: KnowledgeItem) => void;
}

export function KnowledgeCard({ item, onViewDetail }: KnowledgeCardProps) {
  const config = typeConfig[item.type];

  return (
    <div className="group rounded-xl border border-border bg-card p-4 transition-all hover:shadow-md hover:border-primary/30 cursor-pointer flex flex-col gap-3"
      onClick={() => onViewDetail(item)}
    >
      <div className="flex items-start justify-between gap-2">
        <Badge className={`${config.className} border text-xs font-medium`}>
          {config.label}
        </Badge>
        <span className="text-xs text-muted-foreground shrink-0">v{item.version}</span>
      </div>

      <h3 className="font-medium text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
        {item.title}
      </h3>

      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
        {item.content}
      </p>

      <div className="flex flex-wrap gap-1">
        {item.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0 h-4 font-normal">
            {tag}
          </Badge>
        ))}
        {item.tags.length > 3 && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 font-normal">
            +{item.tags.length - 3}
          </Badge>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/50">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <BookOpen className="size-3" />
          <span>{item.createdBy}</span>
          <span className="text-border">|</span>
          <span>{item.createdAt.slice(0, 10)}</span>
        </div>
        <Button variant="ghost" size="xs" className="text-xs text-primary">
          查看详情
        </Button>
      </div>
    </div>
  );
}
