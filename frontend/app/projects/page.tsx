"use client"

import { useState, useMemo } from "react"
import { Search, FolderKanban } from "lucide-react"
import { mockProjects } from "@/lib/mock/data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ProjectStatusBadge } from "@/components/projects/project-status-badge"
import { RiskLevelBadge } from "@/components/projects/risk-level-badge"
import { ProgressBar } from "@/components/projects/progress-bar"

const statusOptions: { value: string; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "planning", label: "规划中" },
  { value: "in_progress", label: "进行中" },
  { value: "on_hold", label: "暂停" },
  { value: "completed", label: "已完成" },
  { value: "cancelled", label: "已取消" },
]

const industryOptions = Array.from(new Set(mockProjects.map((p) => p.industry)))

const sortOptions = [
  { value: "createdAt", label: "创建时间" },
  { value: "progress", label: "进度" },
  { value: "riskLevel", label: "风险等级" },
]

const PAGE_SIZE = 10

export default function ProjectsPage() {
  const [statusFilter, setStatusFilter] = useState("all")
  const [industryFilter, setIndustryFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState("createdAt")
  const [currentPage, setCurrentPage] = useState(1)

  const filteredProjects = useMemo(() => {
    let result = [...mockProjects]

    // Filter by status
    if (statusFilter !== "all") {
      result = result.filter((p) => p.status === statusFilter)
    }

    // Filter by industry
    if (industryFilter !== "all") {
      result = result.filter((p) => p.industry === industryFilter)
    }

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.client.toLowerCase().includes(q) ||
          p.managerName.toLowerCase().includes(q)
      )
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "progress":
          return b.progress - a.progress
        case "riskLevel":
          return b.riskLevel - a.riskLevel
        case "createdAt":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
    })

    return result
  }, [statusFilter, industryFilter, searchQuery, sortBy])

  const totalPages = Math.ceil(filteredProjects.length / PAGE_SIZE)
  const paginatedProjects = filteredProjects.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const formatBudget = (amount: number) => {
    if (amount >= 10000) {
      return `${(amount / 10000).toFixed(1)}万`
    }
    return amount.toLocaleString()
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <FolderKanban className="size-6 text-primary" />
        <h1 className="text-2xl font-semibold">项目管理</h1>
        <Badge variant="secondary" className="text-sm">
          {filteredProjects.length} 个项目
        </Badge>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v ?? "all"); setCurrentPage(1) }}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="项目状态" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={industryFilter} onValueChange={(v) => { setIndustryFilter(v ?? "all"); setCurrentPage(1) }}>
          <SelectTrigger className="w-28">
            <SelectValue placeholder="行业" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部行业</SelectItem>
            {industryOptions.map((ind) => (
              <SelectItem key={ind} value={ind}>
                {ind}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="搜索项目名称、客户、负责人..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
            className="pl-8"
          />
        </div>

        <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          <span>排序：</span>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v ?? "createdAt")}>
            <SelectTrigger className="w-28" size="sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Project Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[220px]">项目名称</TableHead>
              <TableHead>客户</TableHead>
              <TableHead>行业</TableHead>
              <TableHead>状态</TableHead>
              <TableHead className="w-[160px]">进度</TableHead>
              <TableHead>预算执行</TableHead>
              <TableHead>风险等级</TableHead>
              <TableHead>负责人</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProjects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  暂无匹配的项目
                </TableCell>
              </TableRow>
            ) : (
              paginatedProjects.map((project) => {
                const isOverBudget = project.spent > project.budget
                return (
                  <TableRow
                    key={project.id}
                    className="cursor-pointer"
                    onClick={() => window.location.href = `/projects/${project.id}`}
                  >
                    <TableCell className="font-medium">{project.name}</TableCell>
                    <TableCell>{project.client}</TableCell>
                    <TableCell>{project.industry}</TableCell>
                    <TableCell>
                      <ProjectStatusBadge status={project.status} />
                    </TableCell>
                    <TableCell>
                      <ProgressBar value={project.progress} />
                    </TableCell>
                    <TableCell>
                      <span className={isOverBudget ? "text-red-600 font-medium" : ""}>
                        {formatBudget(project.spent)} / {formatBudget(project.budget)}
                      </span>
                      {isOverBudget && (
                        <span className="ml-1 text-xs text-red-500">
                          (+{((project.spent / project.budget - 1) * 100).toFixed(0)}%)
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <RiskLevelBadge level={project.riskLevel} />
                    </TableCell>
                    <TableCell>{project.managerName}</TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            共 {filteredProjects.length} 个项目，第 {currentPage}/{totalPages} 页
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              上一页
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={page === currentPage ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              下一页
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
