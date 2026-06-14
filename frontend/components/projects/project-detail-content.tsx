"use client"

import Link from "next/link"
import {
  ArrowLeft,
  Calendar,
  Users,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Circle,
  Loader2,
} from "lucide-react"
import { mockProjects, mockMilestones, mockMembers, mockDocuments } from "@/lib/mock/data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ProjectStatusBadge } from "@/components/projects/project-status-badge"
import { RiskLevelBadge } from "@/components/projects/risk-level-badge"
import { ProgressBar } from "@/components/projects/progress-bar"
import { GanttChart } from "@/components/projects/gantt-chart"

export function ProjectDetailContent({ id }: { id: string }) {
  const project = mockProjects.find((p) => p.id === id)

  if (!project) {
    return (
      <div className="p-6">
        <Link href="/projects">
          <Button variant="ghost">
            <ArrowLeft className="size-4" />
            返回项目列表
          </Button>
        </Link>
        <div className="mt-20 text-center text-muted-foreground">
          <p className="text-lg">项目未找到</p>
          <p className="text-sm mt-2">请检查项目ID是否正确</p>
        </div>
      </div>
    )
  }

  const milestones = mockMilestones[project.id] || mockMilestones["p1"] || []
  const members = mockMembers[project.id] || mockMembers["p1"] || []
  const documents = mockDocuments[project.id] || mockDocuments["p1"] || []

  const remaining = project.budget - project.spent
  const budgetRate = project.budget > 0 ? (project.spent / project.budget) * 100 : 0
  const isOverBudget = project.spent > project.budget

  const formatCurrency = (amount: number) => {
    if (amount >= 10000) {
      return `¥${(amount / 10000).toFixed(1)}万`
    }
    return `¥${amount.toLocaleString()}`
  }

  const milestoneStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="size-5 text-green-500" />
      case "in_progress":
        return <Loader2 className="size-5 text-blue-500 animate-spin" />
      case "overdue":
        return <AlertCircle className="size-5 text-red-500" />
      case "pending":
        return <Circle className="size-5 text-gray-400" />
      default:
        return <Circle className="size-5 text-gray-400" />
    }
  }

  const milestoneStatusLabel = (status: string) => {
    switch (status) {
      case "completed": return "已完成"
      case "in_progress": return "进行中"
      case "overdue": return "已逾期"
      case "pending": return "待开始"
      default: return "未知"
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Back button */}
      <Link href="/projects">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="size-4" />
          返回项目列表
        </Button>
      </Link>

      {/* Project Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>{project.client}</span>
            <span>·</span>
            <span>{project.industry}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ProjectStatusBadge status={project.status} />
          <RiskLevelBadge level={project.riskLevel} />
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">基本信息</TabsTrigger>
          <TabsTrigger value="team">团队&里程碑</TabsTrigger>
          <TabsTrigger value="gantt">甘特图</TabsTrigger>
          <TabsTrigger value="docs">文档管理</TabsTrigger>
        </TabsList>

        {/* Tab 1: 基本信息 */}
        <TabsContent value="info" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Project Info */}
            <Card>
              <CardHeader>
                <CardTitle>项目信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">客户</p>
                    <p className="text-sm font-medium">{project.client}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">行业</p>
                    <p className="text-sm font-medium">{project.industry}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">负责人</p>
                    <p className="text-sm font-medium">{project.managerName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">团队规模</p>
                    <p className="text-sm font-medium">{project.teamSize} 人</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">起始日期</p>
                    <p className="text-sm font-medium">{project.startDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">截止日期</p>
                    <p className="text-sm font-medium">{project.endDate}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">项目描述</p>
                  <p className="text-sm leading-relaxed">{project.description}</p>
                </div>
              </CardContent>
            </Card>

            {/* Right: Budget & Progress */}
            <div className="space-y-6">
              {/* Budget Card */}
              <Card>
                <CardHeader>
                  <CardTitle>预算概况</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6">
                    {/* Circular progress */}
                    <div className="relative size-28 shrink-0">
                      <svg className="size-28 -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50" cy="50" r="42"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="8"
                          className="text-muted"
                        />
                        <circle
                          cx="50" cy="50" r="42"
                          fill="none"
                          stroke={isOverBudget ? "#EF4444" : "hsl(var(--primary))"}
                          strokeWidth="8"
                          strokeDasharray={`${Math.min(budgetRate, 100) * 2.64} 264`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-lg font-semibold tabular-nums">
                          {budgetRate.toFixed(0)}%
                        </span>
                        <span className="text-[10px] text-muted-foreground">执行率</span>
                      </div>
                    </div>
                    <div className="flex-1 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">总预算</span>
                        <span className="font-medium">{formatCurrency(project.budget)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">已支出</span>
                        <span className={`font-medium ${isOverBudget ? "text-red-600" : ""}`}>
                          {formatCurrency(project.spent)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">剩余</span>
                        <span className={`font-medium ${remaining < 0 ? "text-red-600" : ""}`}>
                          {formatCurrency(remaining)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Progress Card */}
              <Card>
                <CardHeader>
                  <CardTitle>项目进度</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">整体进度</span>
                    <span className="text-2xl font-semibold tabular-nums">{project.progress}%</span>
                  </div>
                  <ProgressBar value={project.progress} className="w-full" />
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-xs text-muted-foreground">起始日期</p>
                      <p className="text-sm font-medium mt-1">{project.startDate}</p>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-xs text-muted-foreground">截止日期</p>
                      <p className="text-sm font-medium mt-1">{project.endDate}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: 团队&里程碑 */}
        <TabsContent value="team" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Team Members */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="size-4" />
                  团队成员
                </CardTitle>
              </CardHeader>
              <CardContent>
                {members.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">暂无团队成员数据</p>
                ) : (
                  <div className="space-y-3">
                    {members.map((member) => (
                      <div key={member.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                        <Avatar size="sm">
                          <AvatarFallback>{member.name.slice(-2)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.role}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium tabular-nums">{member.allocation}%</span>
                          <p className="text-xs text-muted-foreground">投入比例</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Milestones Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="size-4" />
                  里程碑
                </CardTitle>
              </CardHeader>
              <CardContent>
                {milestones.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">暂无里程碑数据</p>
                ) : (
                  <div className="relative">
                    {/* Vertical line */}
                    <div className="absolute left-[10px] top-2 bottom-2 w-px bg-border" />
                    <div className="space-y-4">
                      {milestones.map((milestone) => (
                        <div key={milestone.id} className="relative flex gap-3 pl-7">
                          {/* Status icon */}
                          <div className="absolute left-0 top-0.5 z-10 bg-background">
                            {milestoneStatusIcon(milestone.status)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium">{milestone.name}</p>
                              <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                                {milestoneStatusLabel(milestone.status)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              <span>截止: {milestone.dueDate}</span>
                              {milestone.actualDate && (
                                <>
                                  <span>·</span>
                                  <span>完成: {milestone.actualDate}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 3: 甘特图 */}
        <TabsContent value="gantt" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>项目甘特图</CardTitle>
            </CardHeader>
            <CardContent>
              <GanttChart milestones={milestones} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: 文档管理 */}
        <TabsContent value="docs" className="mt-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-4" />
                项目文档
              </CardTitle>
              <Button variant="outline" size="sm" disabled>
                <Upload className="size-3.5" />
                上传文档
              </Button>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">暂无文档</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>文档名称</TableHead>
                      <TableHead>版本</TableHead>
                      <TableHead>上传人</TableHead>
                      <TableHead>上传日期</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <FileText className="size-4 text-muted-foreground" />
                            {doc.name}
                          </div>
                        </TableCell>
                        <TableCell>v{Math.floor(doc.version / 10)}.{doc.version % 10}</TableCell>
                        <TableCell>{doc.uploadedBy}</TableCell>
                        <TableCell>{doc.createdAt}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
