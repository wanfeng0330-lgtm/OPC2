"use client";

import { useState } from "react";
import { KnowledgeItem } from "@/types";
import { mockKnowledge } from "@/lib/mock/data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { KnowledgeCard } from "@/components/knowledge/knowledge-card";
import { KnowledgeDetail } from "@/components/knowledge/knowledge-detail";
import { Search, Sparkles, BookOpen } from "lucide-react";

const typeTabs: { value: string; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "case", label: "案例库" },
  { value: "sop", label: "SOP库" },
  { value: "rule", label: "规则库" },
  { value: "template", label: "模板库" },
];

export default function KnowledgePage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<KnowledgeItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const filteredItems = mockKnowledge.filter((item) => {
    const matchesType = activeTab === "all" || item.type === activeTab;
    const matchesSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const handleViewDetail = (item: KnowledgeItem) => {
    setSelectedItem(item);
    setDetailOpen(true);
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-9 rounded-lg bg-blue-100">
            <BookOpen className="size-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">知识库中心</h1>
            <p className="text-sm text-muted-foreground">
              共 {filteredItems.length} 条知识
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="搜索知识库..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 pr-20"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-primary">
          <Sparkles className="size-3" />
          <span>语义检索</span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          {typeTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
              {tab.value !== "all" && (
                <Badge variant="ghost" className="ml-1 h-4 min-w-4 px-1 text-[10px]">
                  {mockKnowledge.filter((k) => k.type === tab.value).length}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {typeTabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <BookOpen className="size-12 mb-3 opacity-30" />
                <p className="text-sm">暂无匹配的知识条目</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                {filteredItems.map((item) => (
                  <KnowledgeCard
                    key={item.id}
                    item={item}
                    onViewDetail={handleViewDetail}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Detail Drawer */}
      <KnowledgeDetail
        item={selectedItem}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}
