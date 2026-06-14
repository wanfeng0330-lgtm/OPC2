# PM Insight Copilot - 系统设计文档

## 1. 项目概述

PM Insight Copilot 是面向项目制科技服务公司的企业级AI助手，解决项目资料分散、风险发现滞后、经营分析效率低及月报撰写耗时等核心痛点。

**核心差异化价值**：Agent协作 + RAG知识增强 + 可解释风险分析 + 人机协同审核，而非传统项目管理功能堆砌。

## 2. 系统架构

### 2.1 部署架构（方案3：静态前端 + 云端后端）

```
Vercel (前端)  ←HTTPS→  Render/Railway (FastAPI + LangGraph)  ←→  Supabase (DB + Auth + Storage)
```

### 2.2 技术栈

| 层 | 技术 | 版本 |
|---|---|---|
| 前端框架 | Next.js (App Router) | 14.x |
| 语言 | TypeScript | 5.x |
| UI组件 | shadcn/ui + Radix UI | latest |
| 样式 | Tailwind CSS | 3.x |
| 图表 | Recharts | 2.x |
| 甘特图 | @syncfusion/ej2-react-gantt 或 gantt-task-react | latest |
| 后端框架 | FastAPI | 0.100+ |
| ORM | SQLAlchemy 2.0 + Alembic | latest |
| AI框架 | LangGraph + LangChain | latest |
| LLM | OpenAI GPT-4o / GPT-4o-mini | latest |
| 数据库 | PostgreSQL (Supabase) | 15+ |
| 向量检索 | pgvector (Supabase扩展) | latest |
| 认证 | Supabase Auth + JWT | - |
| 文件存储 | Supabase Storage | - |
| 实时通知 | Supabase Realtime | - |

### 2.3 项目目录结构

```
d:\OPC\
├── frontend/                    # Next.js 前端
│   ├── app/                     # App Router 页面
│   │   ├── (auth)/             # 认证相关页面
│   │   ├── (dashboard)/        # 主布局+驾驶舱
│   │   ├── projects/           # 项目管理
│   │   ├── ai-assistant/       # AI助手
│   │   ├── knowledge/          # 知识库
│   │   ├── risk/               # 风险分析
│   │   ├── reports/            # 报告生成
│   │   └── review/             # 人工审核
│   ├── components/             # 组件
│   │   ├── ui/                 # shadcn基础组件
│   │   ├── dashboard/          # 驾驶舱组件
│   │   ├── projects/           # 项目管理组件
│   │   ├── ai/                 # AI助手组件
│   │   ├── knowledge/          # 知识库组件
│   │   ├── risk/               # 风险分析组件
│   │   ├── reports/            # 报告组件
│   │   └── review/             # 审核组件
│   ├── lib/                    # 工具库
│   │   ├── api.ts              # API客户端
│   │   ├── auth.ts             # 认证工具
│   │   ├── mock/               # Mock数据
│   │   └── utils.ts            # 通用工具
│   ├── hooks/                  # 自定义Hooks
│   └── types/                  # TypeScript类型定义
├── backend/                     # FastAPI 后端
│   ├── app/
│   │   ├── api/                # API路由
│   │   │   ├── v1/
│   │   │   │   ├── auth.py
│   │   │   │   ├── projects.py
│   │   │   │   ├── knowledge.py
│   │   │   │   ├── risk.py
│   │   │   │   ├── reports.py
│   │   │   │   └── review.py
│   │   ├── core/               # 核心配置
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   └── deps.py
│   │   ├── models/             # SQLAlchemy模型
│   │   ├── schemas/            # Pydantic模型
│   │   ├── services/           # 业务逻辑
│   │   └── main.py
│   ├── alembic/                # 数据库迁移
│   └── tests/
├── agent/                       # LangGraph Agent服务
│   ├── agents/
│   │   ├── requirement.py      # 需求分析Agent
│   │   ├── knowledge.py        # 知识检索Agent
│   │   ├── risk.py             # 风险分析Agent
│   │   ├── report.py           # 报告生成Agent
│   │   └── review.py           # 审核Agent
│   ├── graph/
│   │   ├── workflow.py         # LangGraph工作流定义
│   │   └── state.py            # 共享状态定义
│   ├── rag/
│   │   ├── embeddings.py       # 向量嵌入
│   │   ├── retriever.py        # RAG检索器
│   │   └── chunking.py         # 文档分块
│   ├── tools/                  # Agent工具(MCP)
│   │   ├── project_tools.py
│   │   ├── risk_tools.py
│   │   └── report_tools.py
│   └── main.py                 # Agent服务入口
└── docs/
    └── superpowers/
        └── specs/              # 设计文档
```

## 3. 数据库设计

### 3.1 核心实体

```sql
-- 用户与角色
users (id, email, name, avatar, role, created_at)
roles (id, name, permissions[])
permissions (id, name, resource, action)

-- 项目管理
projects (id, name, client, industry, status, start_date, end_date,
          budget, spent, progress, risk_level, manager_id, created_at)
project_members (project_id, user_id, role)
project_milestones (id, project_id, name, due_date, status, actual_date)
project_documents (id, project_id, name, file_url, version, uploaded_by, created_at)

-- 知识库
knowledge_items (id, type, title, content, tags[], embedding vector(1536),
                 version, created_by, created_at)
-- type: case | sop | rule | template

-- 风险管理
risk_assessments (id, project_id, risk_level, budget_deviation, cost_overrun,
                  schedule_delay, quality_issues, analysis, suggestions,
                  assessed_at, assessed_by)

-- 报告
reports (id, project_id, type, title, content_json, status,
         generated_by, reviewed_by, created_at)
-- type: diagnosis | monthly | retrospective
-- status: draft | pending_review | approved | rejected

-- 审核记录
review_records (id, report_id, reviewer_id, result, comments, reviewed_at)

-- 操作日志
audit_logs (id, user_id, action, resource, detail, ip_address, created_at)

-- AI对话
conversations (id, user_id, title, created_at)
messages (id, conversation_id, role, content, agent_trace, created_at)
-- agent_trace: 记录Agent执行路径，用于可解释性
```

### 3.2 风险评估模型

```
risk_score = w1 * budget_deviation_rate    # 预算偏差率 (权重0.3)
           + w2 * cost_overrun_ratio       # 成本超支比例 (权重0.3)
           + w3 * schedule_delay_days      # 进度延期天数 (权重0.25)
           + w4 * quality_issue_count      # 质量问题数量 (权重0.15)

risk_level = 1 if risk_score < 0.2
           = 2 if risk_score < 0.4
           = 3 if risk_score < 0.6
           = 4 if risk_score < 0.8
           = 5 if risk_score >= 0.8
```

## 4. 多Agent工作流设计

### 4.1 Agent职责

| Agent | 职责 | 输入 | 输出 |
|---|---|---|---|
| 需求分析Agent | 意图识别、实体提取、路由决策 | 用户query | 意图分类+参数+目标Agent |
| 知识检索Agent | RAG检索、相关度排序、来源标注 | 检索query | 检索结果+来源引用 |
| 风险分析Agent | 调用风险模型、生成可解释分析 | 项目数据 | 风险等级+因素贡献+建议 |
| 报告生成Agent | 模板渲染、数据填充、结构化输出 | 报告类型+数据 | 结构化报告JSON |
| 审核Agent | 识别需审核内容、发起流程、跟踪 | 报告内容 | 审核任务+状态 |

### 4.2 LangGraph StateGraph

```python
# 核心状态定义
class AgentState(TypedDict):
    query: str
    intent: str
    entities: dict
    knowledge_context: list[Document]
    project_data: dict
    risk_analysis: dict
    report_content: dict
    needs_review: bool
    review_status: str
    final_response: str
    agent_trace: list[dict]  # 可解释性追踪

# 工作流节点
workflow = StateGraph(AgentState)
workflow.add_node("requirement_analysis", requirement_agent)
workflow.add_node("knowledge_retrieval", knowledge_agent)
workflow.add_node("risk_analysis", risk_agent)
workflow.add_node("report_generation", report_agent)
workflow.add_node("review_check", review_agent)

# 路由逻辑
workflow.add_conditional_edges("requirement_analysis", route_by_intent, {
    "project_query": "knowledge_retrieval",
    "risk_analysis": "risk_analysis",
    "report_generation": "report_generation",
})
workflow.add_edge("knowledge_retrieval", END)
workflow.add_edge("risk_analysis", "knowledge_retrieval")
workflow.add_edge("report_generation", "review_check")
workflow.add_conditional_edges("review_check", check_review_needed, {
    True: END,   # 等待人工审核
    False: END,  # 直接返回
})
```

### 4.3 MCP工具集成

Agent通过MCP协议暴露工具给外部调用：
- `query_project`: 查询项目数据
- `assess_risk`: 执行风险评估
- `search_knowledge`: RAG语义检索
- `generate_report`: 生成报告
- `submit_review`: 提交审核

## 5. 前端页面设计

### 5.1 全局布局

- **左侧边栏**：导航菜单（Linear风格，暗色调，紧凑图标+文字）
- **顶部栏**：搜索框、通知铃铛、用户头像
- **主内容区**：各模块内容

### 5.2 各页面设计要点

| 页面 | 核心组件 | 交互要点 |
|---|---|---|
| 驾驶舱 | KPI卡片组、趋势图(Recharts Line)、风险饼图、行业饼图、预警列表 | 数据实时刷新，预警项可点击跳转 |
| 项目列表 | 筛选栏、排序表、批量操作栏 | 筛选条件组合，状态标签彩色编码 |
| 项目详情 | 信息卡片、成员列表、时间线、甘特图、预算进度条 | 甘特图支持拖拽调整 |
| AI助手 | 对话面板(左)、Agent执行追踪(右) | 流式输出，Agent路径可视化 |
| 知识库 | 分类Tab、搜索栏、卡片列表、详情侧抽屉 | 语义搜索，引用来源高亮 |
| 风险分析 | 热力图、趋势图、因素贡献饼图、预警列表 | 风险因素可展开查看解释 |
| 报告生成 | 模板选择、AI生成预览、编辑器、导出按钮 | 生成过程动画，编辑后自动保存 |
| 人工审核 | 待审核列表、审核面板(内容+意见+操作) | 紧急度排序，一键通过/驳回 |

### 5.3 设计风格

- **配色**：深色侧边栏(#0F172A)，浅色主区(#F8FAFC)，主色蓝(#3B82F6)，风险红(#EF4444)，成功绿(#22C55E)
- **字体**：Inter / system-ui
- **圆角**：8px（卡片），6px（按钮），12px（模态框）
- **间距**：4px基准网格，24px页面内边距
- **动画**：页面切换fade-in 200ms，数据加载skeleton

## 6. API设计

### 6.1 RESTful API (v1)

```
# 认证
POST   /api/v1/auth/login
POST   /api/v1/auth/register
GET    /api/v1/auth/me

# 项目
GET    /api/v1/projects?status=&client=&manager=&sort=&page=&limit=
GET    /api/v1/projects/:id
POST   /api/v1/projects
PUT    /api/v1/projects/:id
GET    /api/v1/projects/:id/milestones
POST   /api/v1/projects/:id/documents
GET    /api/v1/projects/:id/gantt

# 知识库
GET    /api/v1/knowledge?type=&search=&page=&limit=
POST   /api/v1/knowledge
GET    /api/v1/knowledge/search?q=  (语义检索)

# 风险
GET    /api/v1/risk/heatmap
GET    /api/v1/risk/project/:id
POST   /api/v1/risk/assess/:project_id
GET    /api/v1/risk/trend

# 报告
POST   /api/v1/reports/generate
GET    /api/v1/reports?project_id=&type=&status=
GET    /api/v1/reports/:id
PUT    /api/v1/reports/:id
POST   /api/v1/reports/:id/export?format=pdf|word|excel

# 审核
GET    /api/v1/reviews?status=urgent
POST   /api/v1/reviews/:id/approve
POST   /api/v1/reviews/:id/reject

# AI对话
POST   /api/v1/ai/chat (SSE流式)
GET    /api/v1/ai/conversations
GET    /api/v1/ai/conversations/:id
```

## 7. 安全设计

- **认证**：Supabase Auth (JWT)，access_token 15分钟过期，refresh_token 7天
- **RBAC**：3级角色 - admin(全部权限)、manager(项目级)、member(只读+编辑分配内容)
- **数据加密**：Supabase TLS传输加密，敏感字段AES-256加密存储
- **审计**：所有写操作记录audit_logs
- **API安全**：速率限制(100req/min)，CORS白名单，输入验证(Pydantic)

## 8. MVP范围

### Phase 1 (MVP - 核心验证)
- 企业驾驶舱（KPI+图表+预警）
- 项目列表+详情（含甘特图）
- AI助手（对话+Agent追踪可视化）
- 知识库（RAG语义检索）
- 风险分析（热力图+可解释分析）
- Mock数据完整填充

### Phase 2 (完整功能)
- 报告生成中心
- 人工审核中心
- 文件上传/版本管理
- 语音输入

### Phase 3 (增强)
- 实时协作
- 第三方集成
- 性能优化
