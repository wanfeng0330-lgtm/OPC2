"use client";

import { KnowledgeItem, KnowledgeType } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { BookOpen, Calendar, Tag, User, FileText, History } from "lucide-react";

const typeConfig: Record<KnowledgeType, { label: string; className: string }> = {
  case: { label: "案例", className: "bg-blue-100 text-blue-700 border-blue-200" },
  sop: { label: "SOP", className: "bg-green-100 text-green-700 border-green-200" },
  rule: { label: "规则", className: "bg-amber-100 text-amber-700 border-amber-200" },
  template: { label: "模板", className: "bg-purple-100 text-purple-700 border-purple-200" },
};

interface KnowledgeDetailProps {
  item: KnowledgeItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function KnowledgeDetail({ item, open, onOpenChange }: KnowledgeDetailProps) {
  if (!item) return null;

  const config = typeConfig[item.type];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-2 mb-1">
            <Badge className={`${config.className} border text-xs font-medium`}>
              {config.label}
            </Badge>
            <Badge variant="outline" className="text-xs font-normal">
              v{item.version}
            </Badge>
          </div>
          <SheetTitle className="text-left text-lg">{item.title}</SheetTitle>
          <SheetDescription className="text-left">
            知识条目详细信息
          </SheetDescription>
        </SheetHeader>

        <Separator className="my-4" />

        <div className="space-y-5 px-4 pb-8">
          {/* Metadata */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <User className="size-4 text-muted-foreground" />
              <span className="text-muted-foreground">创建者</span>
              <span className="font-medium">{item.createdBy}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="size-4 text-muted-foreground" />
              <span className="text-muted-foreground">创建日期</span>
              <span className="font-medium">{item.createdAt.slice(0, 10)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <History className="size-4 text-muted-foreground" />
              <span className="text-muted-foreground">更新日期</span>
              <span className="font-medium">{item.updatedAt.slice(0, 10)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <FileText className="size-4 text-muted-foreground" />
              <span className="text-muted-foreground">版本</span>
              <span className="font-medium">v{item.version}</span>
            </div>
          </div>

          {/* Tags */}
          <div>
            <div className="flex items-center gap-2 mb-2 text-sm font-medium">
              <Tag className="size-4 text-muted-foreground" />
              标签
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Content */}
          <div>
            <div className="flex items-center gap-2 mb-3 text-sm font-medium">
              <BookOpen className="size-4 text-muted-foreground" />
              内容
            </div>
            <div className="rounded-lg bg-muted/50 p-4 text-sm leading-relaxed whitespace-pre-wrap">
              {item.content}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
