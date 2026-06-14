"use client";

import { Plus, FileText, Bot, Search } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const actions = [
  {
    label: "创建项目",
    icon: Plus,
    color: "text-blue-600",
    hoverBg: "hover:bg-blue-50",
    borderColor: "border-blue-200",
  },
  {
    label: "生成月报",
    icon: FileText,
    color: "text-green-600",
    hoverBg: "hover:bg-green-50",
    borderColor: "border-green-200",
  },
  {
    label: "AI分析",
    icon: Bot,
    color: "text-purple-600",
    hoverBg: "hover:bg-purple-50",
    borderColor: "border-purple-200",
  },
  {
    label: "知识检索",
    icon: Search,
    color: "text-amber-600",
    hoverBg: "hover:bg-amber-50",
    borderColor: "border-amber-200",
  },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>快捷操作</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                className={`flex items-center gap-2 rounded-lg border ${action.borderColor} bg-white px-3 py-2.5 text-sm font-medium transition-colors ${action.hoverBg}`}
              >
                <Icon className={`h-4 w-4 ${action.color}`} />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
