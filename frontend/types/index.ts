// User & Auth
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'manager' | 'member';
  createdAt: string;
}

// Project
export type ProjectStatus = 'planning' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';
export type RiskLevel = 1 | 2 | 3 | 4 | 5;

export interface Project {
  id: string;
  name: string;
  client: string;
  industry: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  progress: number;
  riskLevel: RiskLevel;
  managerId: string;
  managerName: string;
  teamSize: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMilestone {
  id: string;
  projectId: string;
  name: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  actualDate?: string;
}

export interface ProjectMember {
  id: string;
  userId: string;
  name: string;
  avatar?: string;
  role: string;
  allocation: number;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  name: string;
  fileUrl: string;
  version: number;
  uploadedBy: string;
  createdAt: string;
}

// Knowledge
export type KnowledgeType = 'case' | 'sop' | 'rule' | 'template';

export interface KnowledgeItem {
  id: string;
  type: KnowledgeType;
  title: string;
  content: string;
  tags: string[];
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Risk
export interface RiskAssessment {
  id: string;
  projectId: string;
  projectName: string;
  riskLevel: RiskLevel;
  budgetDeviation: number;
  costOverrun: number;
  scheduleDelay: number;
  qualityIssues: number;
  analysis: string;
  suggestions: string[];
  factorContributions: { factor: string; contribution: number; description: string }[];
  assessedAt: string;
}

// Report
export type ReportType = 'diagnosis' | 'monthly' | 'retrospective';
export type ReportStatus = 'draft' | 'pending_review' | 'approved' | 'rejected';

export interface Report {
  id: string;
  projectId: string;
  projectName: string;
  type: ReportType;
  title: string;
  content: string;
  status: ReportStatus;
  generatedBy: string;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// Review
export interface ReviewRecord {
  id: string;
  reportId: string;
  reportTitle: string;
  reportType: ReportType;
  reviewerId: string;
  reviewerName: string;
  result?: 'approved' | 'rejected';
  comments?: string;
  submittedBy: string;
  submittedAt: string;
  reviewedAt?: string;
  urgency: 'high' | 'medium' | 'low';
}

// AI Chat
export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  agentTrace?: AgentTraceStep[];
  createdAt: string;
}

export interface AgentTraceStep {
  agent: string;
  action: string;
  input: string;
  output: string;
  duration: number;
  timestamp: string;
}

// Dashboard KPI
export interface DashboardKPI {
  totalProjects: number;
  activeProjects: number;
  highRiskProjects: number;
  avgProfitRate: number;
}

// Chart data
export interface CostTrendData {
  month: string;
  budget: number;
  actual: number;
}

export interface RiskDistribution {
  level: string;
  count: number;
  color: string;
}

export interface IndustryDistribution {
  industry: string;
  count: number;
  percentage: number;
}
