"use client";

import { usePathname } from "next/navigation";
import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const pageTitles: Record<string, string> = {
  "/": "经营驾驶舱",
  "/projects": "项目管理",
  "/ai-assistant": "AI助手",
  "/knowledge": "知识库",
  "/risk": "风险分析",
  "/reports": "报告生成",
  "/review": "人工审核",
};

export function Topbar() {
  const pathname = usePathname();
  const pageTitle = pageTitles[pathname] ?? "PM Insight Copilot";

  return (
    <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-border bg-white px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">PM Insight Copilot</span>
        <span className="text-muted-foreground/50">/</span>
        <span className="font-medium text-foreground">{pageTitle}</span>
      </div>

      {/* Search */}
      <div className="mx-8 flex max-w-md flex-1">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="搜索项目、知识、报告..."
            className="h-9 w-full rounded-lg border-border bg-muted/50 pl-9 text-sm placeholder:text-muted-foreground focus:bg-white"
          />
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-4">
        {/* Notification bell */}
        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
            3
          </span>
        </button>

        {/* User avatar */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          张
        </div>
      </div>
    </header>
  );
}
