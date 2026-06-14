"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Bot,
  BookOpen,
  ShieldAlert,
  FileText,
  ClipboardCheck,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "经营驾驶舱", href: "/", icon: LayoutDashboard },
  { label: "项目管理", href: "/projects", icon: FolderKanban },
  { label: "AI助手", href: "/ai-assistant", icon: Bot },
  { label: "知识库", href: "/knowledge", icon: BookOpen },
  { label: "风险分析", href: "/risk", icon: ShieldAlert },
  { label: "报告生成", href: "/reports", icon: FileText },
  { label: "人工审核", href: "/review", icon: ClipboardCheck },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex h-[56px] items-center gap-3 border-b border-sidebar-border px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
          <Activity className="h-4 w-4 text-sidebar-primary-foreground" />
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-sidebar-foreground">
          PM Insight Copilot
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition-all duration-150",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                      : "text-slate-400 hover:bg-sidebar-accent/50 hover:text-slate-200"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 h-6 w-[3px] rounded-r-full bg-sidebar-primary" />
                  )}
                  <item.icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors duration-150",
                      isActive
                        ? "text-sidebar-primary"
                        : "text-slate-500 group-hover:text-slate-300"
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Info */}
      <div className="border-t border-sidebar-border px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">
            张
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-sidebar-foreground">
              张伟
            </p>
            <p className="truncate text-[12px] text-slate-500">管理员</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
