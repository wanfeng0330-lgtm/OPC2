import {
  Project, ProjectMilestone, ProjectMember, ProjectDocument,
  KnowledgeItem, RiskAssessment, Report, ReviewRecord,
  Conversation, ChatMessage, DashboardKPI,
  CostTrendData, RiskDistribution, IndustryDistribution, User
} from '@/types';

// 用户数据
export const mockUsers: User[] = [
  { id: 'u1', email: 'zhangwei@company.com', name: '张伟', avatar: '', role: 'admin', createdAt: '2024-01-15' },
  { id: 'u2', email: 'lina@company.com', name: '李娜', avatar: '', role: 'manager', createdAt: '2024-02-01' },
  { id: 'u3', email: 'wangqiang@company.com', name: '王强', avatar: '', role: 'manager', createdAt: '2024-03-10' },
  { id: 'u4', email: 'zhaoli@company.com', name: '赵丽', avatar: '', role: 'member', createdAt: '2024-04-05' },
  { id: 'u5', email: 'liuyang@company.com', name: '刘洋', avatar: '', role: 'member', createdAt: '2024-05-20' },
];

// 项目数据
export const mockProjects: Project[] = [
  {
    id: 'P001', name: '智慧园区数字化平台', client: '中关村科技园', industry: '科技服务',
    status: 'in_progress', startDate: '2026-04-01', endDate: '2026-05-31',
    budget: 42, spent: 36, progress: 85, riskLevel: 3,
    managerId: 'u2', managerName: '李娜', teamSize: 8,
    description: '为中关村科技园搭建智慧园区数字化管理平台，包含物业管理、企业服务、数据分析模块。',
    createdAt: '2026-03-20', updatedAt: '2026-06-10'
  },
  {
    id: 'P002', name: '企业数字化转型咨询', client: '华润集团', industry: '咨询交付',
    status: 'in_progress', startDate: '2026-04-15', endDate: '2026-05-30',
    budget: 28, spent: 31, progress: 93, riskLevel: 5,
    managerId: 'u3', managerName: '王强', teamSize: 5,
    description: '为华润集团提供数字化转型战略咨询，包含现状评估、方案设计和实施路线图。',
    createdAt: '2026-04-01', updatedAt: '2026-06-12'
  },
  {
    id: 'P003', name: '产品质量检测系统', client: '国家质检中心', industry: '检测服务',
    status: 'in_progress', startDate: '2026-05-01', endDate: '2026-06-20',
    budget: 35, spent: 18, progress: 44, riskLevel: 1,
    managerId: 'u2', managerName: '李娜', teamSize: 6,
    description: '为国家质检中心开发产品质量检测数据管理系统。',
    createdAt: '2026-04-25', updatedAt: '2026-06-08'
  },
  {
    id: 'P004', name: '科技展览策划执行', client: '深圳国际会展中心', industry: '展览策划',
    status: 'planning', startDate: '2026-06-15', endDate: '2026-07-20',
    budget: 20, spent: 5, progress: 23, riskLevel: 1,
    managerId: 'u3', managerName: '王强', teamSize: 4,
    description: '深圳国际科技展览会的整体策划与执行服务。',
    createdAt: '2026-06-01', updatedAt: '2026-06-05'
  },
  {
    id: 'P005', name: '数据治理平台实施', client: '招商银行', industry: '科技服务',
    status: 'in_progress', startDate: '2026-03-20', endDate: '2026-06-03',
    budget: 55, spent: 49, progress: 93, riskLevel: 5,
    managerId: 'u2', managerName: '李娜', teamSize: 10,
    description: '为招商银行实施企业级数据治理平台，包含数据标准、质量规则、元数据管理。',
    createdAt: '2026-03-10', updatedAt: '2026-06-13'
  },
  {
    id: 'P006', name: '合规审计咨询项目', client: '中国人寿', industry: '咨询交付',
    status: 'in_progress', startDate: '2026-05-05', endDate: '2026-06-14',
    budget: 31, spent: 25, progress: 98, riskLevel: 4,
    managerId: 'u3', managerName: '王强', teamSize: 4,
    description: '为中国人寿提供合规审计咨询服务，包含内控评估和合规报告编制。',
    createdAt: '2026-04-28', updatedAt: '2026-06-12'
  },
  {
    id: 'P007', name: '环境检测数据平台', client: '生态环境部', industry: '检测服务',
    status: 'planning', startDate: '2026-06-20', endDate: '2026-07-20',
    budget: 18, spent: 4, progress: 20, riskLevel: 1,
    managerId: 'u2', managerName: '李娜', teamSize: 3,
    description: '为生态环境部开发环境检测数据采集与分析平台。',
    createdAt: '2026-06-10', updatedAt: '2026-06-12'
  },
  {
    id: 'P008', name: '智能运维监控平台', client: '国家电网', industry: '科技服务',
    status: 'in_progress', startDate: '2026-04-10', endDate: '2026-06-14',
    budget: 48, spent: 33, progress: 62, riskLevel: 2,
    managerId: 'u3', managerName: '王强', teamSize: 7,
    description: '为国家电网开发智能运维监控平台，实现设备状态监测和预测性维护。',
    createdAt: '2026-04-01', updatedAt: '2026-06-11'
  },
];

// 项目里程碑
export const mockMilestones: Record<string, ProjectMilestone[]> = {
  P001: [
    { id: 'm1', projectId: 'P001', name: '需求调研完成', dueDate: '2026-04-15', status: 'completed', actualDate: '2026-04-14' },
    { id: 'm2', projectId: 'P001', name: '平台架构设计评审', dueDate: '2026-04-25', status: 'completed', actualDate: '2026-04-26' },
    { id: 'm3', projectId: 'P001', name: '物业管理模块开发完成', dueDate: '2026-05-10', status: 'completed', actualDate: '2026-05-12' },
    { id: 'm4', projectId: 'P001', name: '企业服务模块开发完成', dueDate: '2026-05-20', status: 'in_progress' },
    { id: 'm5', projectId: 'P001', name: '数据分析模块集成测试', dueDate: '2026-05-28', status: 'pending' },
    { id: 'm6', projectId: 'P001', name: '平台验收上线', dueDate: '2026-05-31', status: 'pending' },
  ],
  P002: [
    { id: 'm7', projectId: 'P002', name: '现状评估完成', dueDate: '2026-04-25', status: 'completed', actualDate: '2026-04-24' },
    { id: 'm8', projectId: 'P002', name: '数字化转型方案设计', dueDate: '2026-05-10', status: 'completed', actualDate: '2026-05-12' },
    { id: 'm9', projectId: 'P002', name: '实施路线图交付', dueDate: '2026-05-25', status: 'completed', actualDate: '2026-05-28' },
    { id: 'm10', projectId: 'P002', name: '客户验收', dueDate: '2026-05-30', status: 'in_progress' },
  ],
  P005: [
    { id: 'm11', projectId: 'P005', name: '数据标准制定', dueDate: '2026-04-10', status: 'completed', actualDate: '2026-04-12' },
    { id: 'm12', projectId: 'P005', name: '质量规则引擎开发', dueDate: '2026-04-30', status: 'completed', actualDate: '2026-05-02' },
    { id: 'm13', projectId: 'P005', name: '元数据管理模块开发', dueDate: '2026-05-15', status: 'completed', actualDate: '2026-05-18' },
    { id: 'm14', projectId: 'P005', name: '平台集成测试', dueDate: '2026-05-25', status: 'completed', actualDate: '2026-05-28' },
    { id: 'm15', projectId: 'P005', name: '客户验收上线', dueDate: '2026-06-03', status: 'in_progress' },
  ],
  P006: [
    { id: 'm16', projectId: 'P006', name: '内控评估启动', dueDate: '2026-05-10', status: 'completed', actualDate: '2026-05-10' },
    { id: 'm17', projectId: 'P006', name: '内控评估完成', dueDate: '2026-05-25', status: 'completed', actualDate: '2026-05-24' },
    { id: 'm18', projectId: 'P006', name: '合规报告编制', dueDate: '2026-06-05', status: 'completed', actualDate: '2026-06-06' },
    { id: 'm19', projectId: 'P006', name: '报告审核与交付', dueDate: '2026-06-14', status: 'in_progress' },
  ],
};

// 项目成员
export const mockMembers: Record<string, ProjectMember[]> = {
  P001: [
    { id: 'pm1', userId: 'u2', name: '李娜', avatar: '', role: '项目经理', allocation: 60 },
    { id: 'pm2', userId: 'u4', name: '赵丽', avatar: '', role: '前端开发', allocation: 100 },
    { id: 'pm3', userId: 'u5', name: '刘洋', avatar: '', role: '后端开发', allocation: 100 },
    { id: 'pm4', userId: 'u6', name: '陈明', avatar: '', role: '数据分析', allocation: 80 },
    { id: 'pm5', userId: 'u7', name: '孙婷', avatar: '', role: 'UI设计师', allocation: 50 },
  ],
  P002: [
    { id: 'pm6', userId: 'u3', name: '王强', avatar: '', role: '项目经理', allocation: 80 },
    { id: 'pm7', userId: 'u8', name: '周磊', avatar: '', role: '咨询顾问', allocation: 100 },
    { id: 'pm8', userId: 'u9', name: '吴芳', avatar: '', role: '行业分析师', allocation: 100 },
    { id: 'pm9', userId: 'u10', name: '郑凯', avatar: '', role: '方案架构师', allocation: 60 },
  ],
};

// 项目文档
export const mockDocuments: Record<string, ProjectDocument[]> = {
  P001: [
    { id: 'd1', projectId: 'P001', name: '智慧园区需求规格说明书 v1.2', fileUrl: '/docs/p001-req-spec.pdf', version: 12, uploadedBy: '李娜', createdAt: '2026-04-14' },
    { id: 'd2', projectId: 'P001', name: '平台架构设计文档', fileUrl: '/docs/p001-arch-design.pdf', version: 10, uploadedBy: '刘洋', createdAt: '2026-04-26' },
    { id: 'd3', projectId: 'P001', name: '物业管理模块接口文档 v1.0', fileUrl: '/docs/p001-api-design.pdf', version: 10, uploadedBy: '刘洋', createdAt: '2026-05-08' },
    { id: 'd4', projectId: 'P001', name: '数据分析模块测试报告', fileUrl: '/docs/p001-test-report.xlsx', version: 5, uploadedBy: '陈明', createdAt: '2026-05-25' },
  ],
  P002: [
    { id: 'd5', projectId: 'P002', name: '华润集团现状评估报告', fileUrl: '/docs/p002-assessment.pdf', version: 8, uploadedBy: '周磊', createdAt: '2026-04-24' },
    { id: 'd6', projectId: 'P002', name: '数字化转型方案设计 v2.0', fileUrl: '/docs/p002-solution.pdf', version: 20, uploadedBy: '郑凯', createdAt: '2026-05-12' },
    { id: 'd7', projectId: 'P002', name: '实施路线图 v1.5', fileUrl: '/docs/p002-roadmap.pdf', version: 15, uploadedBy: '王强', createdAt: '2026-05-28' },
  ],
};

// 知识库数据
export const mockKnowledge: KnowledgeItem[] = [
  {
    id: 'k1', type: 'case', title: '银行核心系统升级最佳实践',
    content: '本项目总结了工商银行核心系统升级的关键经验：1) 分阶段迁移策略，先外围后核心；2) 双轨并行运行至少3个月；3) 建立回滚机制，每个阶段都有明确的回滚点；4) 性能测试要覆盖峰值场景的1.5倍；5) 数据迁移需做全量校验。',
    tags: ['银行', '核心系统', '迁移', '最佳实践'], version: 3, createdBy: '张伟', createdAt: '2025-12-15', updatedAt: '2026-05-20'
  },
  {
    id: 'k2', type: 'case', title: '医疗AI项目数据合规要点',
    content: '医疗AI项目需特别注意：1) 患者数据脱敏处理，符合《个人信息保护法》；2) 模型训练数据需获得伦理委员会审批；3) 诊断结果必须由医生复核，AI仅作辅助；4) 数据存储需满足等保三级要求；5) 跨机构数据共享需签订数据安全协议。',
    tags: ['医疗', 'AI', '数据合规', '隐私保护'], version: 2, createdBy: '王强', createdAt: '2026-01-10', updatedAt: '2026-04-18'
  },
  {
    id: 'k3', type: 'sop', title: '项目启动流程SOP',
    content: '项目启动标准流程：1) 商务确认合同签署→2) 项目经理指定→3) 启动会召开（含客户、团队、管理层）→4) 项目计划制定→5) 资源分配确认→6) 开发环境搭建→7) 需求调研启动。每个步骤需在项目管理系统中记录，关键节点需管理层审批。',
    tags: ['SOP', '项目启动', '流程'], version: 5, createdBy: '张伟', createdAt: '2024-06-01', updatedAt: '2026-03-15'
  },
  {
    id: 'k4', type: 'sop', title: '代码审查流程SOP',
    content: '代码审查标准流程：1) 开发者提交MR→2) 自动化CI检查通过→3) 至少2名reviewer审查→4) 安全扫描无高危漏洞→5) 代码覆盖率不低于80%→6) reviewer批准后合并。紧急修复可简化为1名reviewer，但需事后补审。',
    tags: ['SOP', '代码审查', '质量'], version: 3, createdBy: '刘洋', createdAt: '2024-08-15', updatedAt: '2026-02-28'
  },
  {
    id: 'k5', type: 'rule', title: '项目风险评估规则',
    content: '风险评估规则：预算偏差率>15%触发黄色预警，>25%触发红色预警；进度延期>7天触发黄色预警，>14天触发红色预警；客户投诉≥2次/月触发红色预警；团队成员流失率>20%触发黄色预警。综合风险等级=0.3×预算偏差+0.3×成本超支+0.25×进度延期+0.15×质量问题。',
    tags: ['规则', '风险评估', '预警'], version: 4, createdBy: '张伟', createdAt: '2024-05-10', updatedAt: '2026-05-01'
  },
  {
    id: 'k6', type: 'rule', title: '项目利润核算规则',
    content: '项目利润核算规则：项目收入=合同金额+变更签证金额；项目成本=人力成本+外包成本+差旅费用+软件许可+硬件采购+管理分摊(15%)；项目利润=项目收入-项目成本；利润率=项目利润/项目收入×100%。人力成本=人员日成本×投入天数，日成本按职级分级计算。',
    tags: ['规则', '财务', '利润核算'], version: 2, createdBy: '张伟', createdAt: '2024-04-20', updatedAt: '2025-12-10'
  },
  {
    id: 'k7', type: 'template', title: '项目月报模板',
    content: '# 项目月报\n## 一、项目概况\n- 项目名称：\n- 报告周期：\n- 项目经理：\n\n## 二、进度概况\n- 本月计划完成：\n- 本月实际完成：\n- 进度偏差分析：\n\n## 三、成本概况\n- 本月预算：\n- 本月实际支出：\n- 成本偏差分析：\n\n## 四、风险与问题\n- 当前风险：\n- 已解决问题：\n- 新增问题：\n\n## 五、下月计划\n- 重点工作：\n- 里程碑节点：\n- 需要支持：',
    tags: ['模板', '月报', '报告'], version: 6, createdBy: '张伟', createdAt: '2024-03-01', updatedAt: '2026-04-20'
  },
  {
    id: 'k8', type: 'template', title: '项目复盘报告模板',
    content: '# 项目复盘报告\n## 一、项目概述\n- 项目名称、周期、团队规模\n- 项目目标与实际达成\n\n## 二、目标达成分析\n- 进度目标：计划vs实际\n- 成本目标：预算vs实际\n- 质量目标：缺陷率、客户满意度\n\n## 三、经验教训\n- 做得好的方面（3-5条）\n- 需要改进的方面（3-5条）\n- 意外发现\n\n## 四、改进建议\n- 流程改进\n- 技术改进\n- 管理改进\n\n## 五、知识沉淀\n- 可复用的技术方案\n- 可推广的管理方法',
    tags: ['模板', '复盘', '报告'], version: 3, createdBy: '张伟', createdAt: '2024-03-15', updatedAt: '2026-01-08'
  },
  {
    id: 'k9', type: 'case', title: '制造行业MES系统实施经验',
    content: 'MES系统实施关键经验：1) 生产流程梳理是基础，必须深入车间一线；2) 数据采集点设计要考虑设备兼容性；3) 与ERP集成需提前定义数据接口规范；4) 分车间逐步上线降低风险；5) 操作工培训至少2轮，现场驻场支持1个月；6) 实时数据看板需根据不同角色定制。',
    tags: ['制造', 'MES', '实施经验'], version: 2, createdBy: '李娜', createdAt: '2026-02-28', updatedAt: '2026-05-15'
  },
  {
    id: 'k10', type: 'sop', title: '项目变更管理SOP',
    content: '变更管理标准流程：1) 变更发起人提交变更申请→2) 项目经理评估影响（范围、进度、成本）→3) 小变更(影响<5%)项目经理审批→4) 大变更(影响≥5%)提交变更控制委员会(CCB)审批→5) 审批通过后更新项目计划→6) 通知所有相关方。所有变更需在系统中留痕。',
    tags: ['SOP', '变更管理', '流程'], version: 2, createdBy: '张伟', createdAt: '2024-07-10', updatedAt: '2025-11-20'
  },
  {
    id: 'k11', type: 'rule', title: '客户满意度评估规则',
    content: '客户满意度评估规则：每月由项目经理收集客户反馈，评估维度包括：1) 交付质量(30%)：缺陷密度、代码质量；2) 响应速度(25%)：问题响应时间、需求变更响应；3) 沟通效果(20%)：汇报及时性、信息透明度；4) 专业能力(15%)：技术方案质量、问题解决能力；5) 团队态度(10%)：服务意识、配合度。综合评分≥90分为优秀，70-89为良好，60-69为一般，<60为差。',
    tags: ['规则', '客户满意度', '评估'], version: 1, createdBy: '张伟', createdAt: '2024-09-01', updatedAt: '2025-06-15'
  },
  {
    id: 'k12', type: 'case', title: '物联网平台高并发架构设计',
    content: '物联网平台高并发设计要点：1) 消息队列削峰填谷，使用Kafka处理设备上报数据；2) 时序数据库存储设备数据，InfluxDB/TDengine；3) 微服务架构，按设备管理、规则引擎、告警中心拆分；4) 边缘计算减轻云端压力；5) 数据库读写分离+分库分表；6) CDN加速静态资源和API响应；7) 弹性伸缩应对流量波动。',
    tags: ['物联网', '高并发', '架构设计'], version: 1, createdBy: '王强', createdAt: '2026-03-10', updatedAt: '2026-05-25'
  },
  {
    id: 'k13', type: 'template', title: '项目经营诊断报告模板',
    content: '# 项目经营诊断报告\n## 一、项目健康度总览\n- 综合评分：\n- 健康状态：🟢健康/🟡关注/🔴预警\n\n## 二、进度诊断\n- 计划完成率：\n- 关键路径分析：\n- 延期风险评估：\n\n## 三、成本诊断\n- 预算执行率：\n- 成本偏差分析：\n- 预计最终成本：\n\n## 四、质量诊断\n- 缺陷趋势：\n- 代码质量指标：\n- 测试覆盖率：\n\n## 五、风险诊断\n- 当前风险等级：\n- 风险因素贡献：\n- 缓解措施建议：\n\n## 六、综合建议',
    tags: ['模板', '诊断报告', '经营分析'], version: 2, createdBy: '张伟', createdAt: '2024-04-10', updatedAt: '2026-02-15'
  },
  {
    id: 'k14', type: 'sop', title: '项目结项流程SOP',
    content: '项目结项标准流程：1) 客户验收签字→2) 系统交付文档整理→3) 源代码归档→4) 知识经验沉淀→5) 团队成员评价→6) 项目复盘会→7) 财务结算→8) 项目关闭。每个步骤需在系统中确认完成，全部完成后项目状态变更为"已结项"。',
    tags: ['SOP', '项目结项', '流程'], version: 3, createdBy: '张伟', createdAt: '2024-05-20', updatedAt: '2026-01-30'
  },
  {
    id: 'k15', type: 'case', title: '金融行业数据安全合规实践',
    content: '金融行业数据安全合规要点：1) 数据分级分类，按敏感程度分为4级；2) 传输加密采用TLS 1.3，存储加密采用AES-256；3) 访问控制最小权限原则，操作日志全记录；4) 定期安全审计和渗透测试；5) 数据脱敏规则：姓名部分遮蔽、身份证号仅显示前3后4、手机号仅显示前3后4；6) 数据出境需通过安全评估。',
    tags: ['金融', '数据安全', '合规'], version: 2, createdBy: '李娜', createdAt: '2025-11-20', updatedAt: '2026-04-10'
  },
];

// 风险评估数据
export const mockRiskAssessments: RiskAssessment[] = [
  {
    id: 'r1', projectId: 'P002', projectName: '企业数字化转型咨询', riskLevel: 5,
    budgetDeviation: 0.107, costOverrun: 0.107, scheduleDelay: 0, qualityIssues: 5,
    analysis: '该项目存在严重的成本超支和质量问题。实际支出31万元，超出预算28万元的10.7%（31/28=110.7%），已触发成本超支预警；同时出现5个质量问题，表明交付成果质量不达标；客户已提出投诉。综合风险等级为5级（极高风险），需立即采取干预措施。',
    suggestions: ['立即冻结非关键需求变更', '与客户沟通调整交付范围和预算', '加强质量审查，安排第三方质量评估', '增加资深顾问支援', '建立每日站会跟踪质量改进进展'],
    factorContributions: [
      { factor: '成本超支', contribution: 0.35, description: '实际支出31万，超出预算3万(10.7%)，咨询人力投入超预期' },
      { factor: '质量问题', contribution: 0.30, description: '5个质量问题待修复，客户已投诉交付成果质量' },
      { factor: '预算偏差', contribution: 0.25, description: '预算偏差率10.7%，成本控制失效' },
      { factor: '客户投诉', contribution: 0.10, description: '客户对交付质量不满，已提出正式投诉' },
    ],
    assessedAt: '2026-06-12T10:30:00Z'
  },
  {
    id: 'r2', projectId: 'P005', projectName: '数据治理平台实施', riskLevel: 5,
    budgetDeviation: 0.109, costOverrun: 0, scheduleDelay: 0, qualityIssues: 4,
    analysis: '该项目接近成本超支红线且存在进度和质量风险。已支出49万元，占预算55万元的89.1%，接近成本超支警戒线；项目进度93.3%（70/75天），存在进度延期风险；同时出现4个质量问题；客户已提出投诉。综合风险等级为5级（极高风险），需紧急干预。',
    suggestions: ['严格控制后续支出，避免成本超支', '加快剩余7%进度交付', '优先修复4个质量问题', '与客户积极沟通，缓解投诉影响', '评估是否需要追加预算'],
    factorContributions: [
      { factor: '预算偏差', contribution: 0.30, description: '已支出49万/预算55万=89.1%，接近成本超支红线' },
      { factor: '质量问题', contribution: 0.28, description: '4个质量问题待修复，客户已投诉' },
      { factor: '进度风险', contribution: 0.25, description: '进度93.3%（70/75天），剩余时间紧迫' },
      { factor: '客户投诉', contribution: 0.17, description: '客户对交付质量和进度不满，已提出投诉' },
    ],
    assessedAt: '2026-06-13T14:20:00Z'
  },
  {
    id: 'r3', projectId: 'P006', projectName: '合规审计咨询项目', riskLevel: 4,
    budgetDeviation: 0, costOverrun: 0, scheduleDelay: 0, qualityIssues: 3,
    analysis: '该项目进度接近截止日期，存在进度和质量风险。项目进度98%（39/40天），距截止仅剩1天；同时出现3个质量问题，存在合规规则冲突；成本控制良好，预算执行率80.6%。综合风险等级为4级（高风险），需关注进度和质量。',
    suggestions: ['确保在截止日期前完成交付', '优先解决3个质量问题中的规则冲突', '与客户确认合规报告的最终版本', '安排质量复核流程'],
    factorContributions: [
      { factor: '进度风险', contribution: 0.35, description: '进度98%（39/40天=97.5%），距截止仅剩1天' },
      { factor: '质量问题', contribution: 0.35, description: '3个质量问题，含合规规则冲突需解决' },
      { factor: '预算偏差', contribution: 0.15, description: '预算执行良好，支出25万/预算31万=80.6%' },
      { factor: '成本超支', contribution: 0.15, description: '无成本超支，成本控制良好' },
    ],
    assessedAt: '2026-06-12T09:15:00Z'
  },
  {
    id: 'r4', projectId: 'P001', projectName: '智慧园区数字化平台', riskLevel: 3,
    budgetDeviation: 0, costOverrun: 0, scheduleDelay: 0, qualityIssues: 2,
    analysis: '该项目存在进度风险和轻微质量问题。项目进度85%（55/60天=91.7%），进度消耗比例高于完成比例，存在延期风险；2个质量问题需关注；成本控制良好，预算执行率85.7%。综合风险等级为3级（中等风险）。',
    suggestions: ['加快企业服务模块开发进度', '修复2个质量问题', '确保数据分析模块按时集成', '关注进度消耗与完成比例的差距'],
    factorContributions: [
      { factor: '进度风险', contribution: 0.40, description: '进度消耗91.7%（55/60天），完成率仅85%，存在延期风险' },
      { factor: '质量问题', contribution: 0.30, description: '2个质量问题待修复' },
      { factor: '预算偏差', contribution: 0.15, description: '预算执行良好，支出36万/预算42万=85.7%' },
      { factor: '成本超支', contribution: 0.15, description: '无成本超支' },
    ],
    assessedAt: '2026-06-10T11:00:00Z'
  },
  {
    id: 'r5', projectId: 'P008', projectName: '智能运维监控平台', riskLevel: 2,
    budgetDeviation: 0, costOverrun: 0, scheduleDelay: 0, qualityIssues: 1,
    analysis: '项目整体可控，进度62%，预算执行率68.8%，成本控制良好。1个轻微质量问题已安排修复。综合风险等级2级（较低风险）。',
    suggestions: ['继续保持当前节奏', '关注设备状态监测模块的测试', '提前准备预测性维护功能验收'],
    factorContributions: [
      { factor: '预算偏差', contribution: 0.35, description: '预算执行良好，支出33万/预算48万=68.8%' },
      { factor: '进度风险', contribution: 0.30, description: '进度62%，按计划推进' },
      { factor: '质量问题', contribution: 0.20, description: '1个轻微质量问题已安排修复' },
      { factor: '成本超支', contribution: 0.15, description: '无成本超支' },
    ],
    assessedAt: '2026-06-11T16:45:00Z'
  },
  {
    id: 'r6', projectId: 'P003', projectName: '产品质量检测系统', riskLevel: 1,
    budgetDeviation: 0, costOverrun: 0, scheduleDelay: 0, qualityIssues: 0,
    analysis: '项目进展正常，进度44%，预算执行率51.4%，成本控制良好。无质量问题。综合风险等级1级（低风险）。',
    suggestions: ['按计划推进开发', '关注检测数据管理模块的测试'],
    factorContributions: [
      { factor: '预算偏差', contribution: 0.40, description: '预算执行良好，支出18万/预算35万=51.4%' },
      { factor: '进度风险', contribution: 0.30, description: '进度44%，按计划推进' },
      { factor: '成本超支', contribution: 0.20, description: '无成本超支' },
      { factor: '质量问题', contribution: 0.10, description: '无质量问题' },
    ],
    assessedAt: '2026-06-08T14:00:00Z'
  },
  {
    id: 'r7', projectId: 'P004', projectName: '科技展览策划执行', riskLevel: 1,
    budgetDeviation: 0, costOverrun: 0, scheduleDelay: 0, qualityIssues: 0,
    analysis: '项目处于规划阶段，进度23%，预算执行率25%，一切正常。无质量问题。综合风险等级1级（低风险）。',
    suggestions: ['按计划推进策划工作', '关注展览方案评审节点'],
    factorContributions: [
      { factor: '预算偏差', contribution: 0.40, description: '预算执行正常，支出5万/预算20万=25%' },
      { factor: '进度风险', contribution: 0.30, description: '进度23%，规划阶段正常' },
      { factor: '成本超支', contribution: 0.20, description: '无成本超支' },
      { factor: '质量问题', contribution: 0.10, description: '无质量问题' },
    ],
    assessedAt: '2026-06-05T10:00:00Z'
  },
  {
    id: 'r8', projectId: 'P007', projectName: '环境检测数据平台', riskLevel: 1,
    budgetDeviation: 0, costOverrun: 0, scheduleDelay: 0, qualityIssues: 0,
    analysis: '项目处于规划初期，进度20%，预算执行率22.2%，一切正常。无质量问题。综合风险等级1级（低风险）。',
    suggestions: ['按计划推进需求调研', '关注环境检测数据采集规范'],
    factorContributions: [
      { factor: '预算偏差', contribution: 0.40, description: '预算执行正常，支出4万/预算18万=22.2%' },
      { factor: '进度风险', contribution: 0.30, description: '进度20%，规划初期正常' },
      { factor: '成本超支', contribution: 0.20, description: '无成本超支' },
      { factor: '质量问题', contribution: 0.10, description: '无质量问题' },
    ],
    assessedAt: '2026-06-12T09:00:00Z'
  },
];

// 报告数据
export const mockReports: Report[] = [
  {
    id: 'rep1', projectId: 'P002', projectName: '企业数字化转型咨询', type: 'diagnosis',
    title: '企业数字化转型咨询经营诊断报告 - 2026年6月',
    content: '## 项目健康度总览\n综合评分：28分/100分\n健康状态：🔴预警\n\n## 进度诊断\n计划完成率：93%，接近完成但成本严重超支。\n\n## 成本诊断\n预算执行率：110.7%，实际支出31万超出预算3万，成本超支10.7%。\n\n## 质量诊断\n5个质量问题待修复，客户已投诉交付成果质量。\n\n## 风险诊断\n当前风险等级：5级（极高风险），需立即干预。',
    status: 'pending_review', generatedBy: 'AI Agent', createdAt: '2026-06-12T10:35:00Z', updatedAt: '2026-06-12T10:35:00Z'
  },
  {
    id: 'rep2', projectId: 'P005', projectName: '数据治理平台实施', type: 'diagnosis',
    title: '数据治理平台实施经营诊断报告 - 2026年6月',
    content: '## 项目健康度总览\n综合评分：35分/100分\n健康状态：🔴预警\n\n## 进度诊断\n计划完成率：93%，进度消耗93.3%（70/75天），剩余时间紧迫。\n\n## 成本诊断\n预算执行率：89.1%，已支出49万接近预算红线，存在超支风险。\n\n## 质量诊断\n4个质量问题待修复，客户已投诉。\n\n## 风险诊断\n当前风险等级：5级（极高风险），需紧急干预。',
    status: 'pending_review', generatedBy: 'AI Agent', createdAt: '2026-06-13T14:25:00Z', updatedAt: '2026-06-13T14:25:00Z'
  },
  {
    id: 'rep3', projectId: 'P006', projectName: '合规审计咨询项目', type: 'monthly',
    title: '合规审计咨询项目月报 - 2026年6月',
    content: '## 一、项目概况\n报告周期：2026年6月\n项目经理：王强\n\n## 二、进度概况\n本月计划完成：合规报告编制与审核\n本月实际完成：报告编制完成，审核进行中\n进度偏差：进度98%，距截止仅剩1天\n\n## 三、成本概况\n本月预算：8万\n本月实际支出：6.5万\n成本偏差：-18.8%，成本控制良好\n\n## 四、风险与问题\n当前风险：4级（高风险），3个质量问题含规则冲突\n需关注：确保截止日期前完成交付',
    status: 'pending_review', generatedBy: 'AI Agent', createdAt: '2026-06-12T09:20:00Z', updatedAt: '2026-06-12T09:20:00Z'
  },
  {
    id: 'rep4', projectId: 'P001', projectName: '智慧园区数字化平台', type: 'monthly',
    title: '智慧园区数字化平台月报 - 2026年6月',
    content: '## 一、项目概况\n报告周期：2026年6月\n项目经理：李娜\n\n## 二、进度概况\n本月计划完成：企业服务模块开发\n本月实际完成：企业服务模块开发进行中\n进度偏差：进度消耗91.7%，完成率85%，存在延期风险\n\n## 三、成本概况\n本月预算：6万\n本月实际支出：5.2万\n成本偏差：-13.3%，成本控制良好\n\n## 四、风险与问题\n当前风险：3级（中等风险），2个质量问题待修复',
    status: 'approved', generatedBy: 'AI Agent', reviewedBy: '张伟', createdAt: '2026-06-10T11:05:00Z', updatedAt: '2026-06-11T14:30:00Z'
  },
  {
    id: 'rep5', projectId: 'P008', projectName: '智能运维监控平台', type: 'monthly',
    title: '智能运维监控平台月报 - 2026年6月',
    content: '## 一、项目概况\n报告周期：2026年6月\n项目经理：王强\n\n## 二、进度概况\n本月计划完成：设备状态监测模块开发\n本月实际完成：设备状态监测模块开发完成80%\n进度偏差：进度62%，按计划推进\n\n## 三、成本概况\n本月预算：7万\n本月实际支出：5.8万\n成本偏差：-17.1%，成本控制良好\n\n## 四、风险与问题\n当前风险：2级（较低风险），1个轻微质量问题',
    status: 'draft', generatedBy: 'AI Agent', createdAt: '2026-06-11T17:00:00Z', updatedAt: '2026-06-11T17:00:00Z'
  },
];

// 审核记录
export const mockReviews: ReviewRecord[] = [
  {
    id: 'rv1', reportId: 'rep1', reportTitle: '企业数字化转型咨询经营诊断报告 - 2026年6月',
    reportType: 'diagnosis', reviewerId: 'u1', reviewerName: '张伟',
    submittedBy: 'AI Agent', submittedAt: '2026-06-12T10:35:00Z', urgency: 'high'
  },
  {
    id: 'rv2', reportId: 'rep2', reportTitle: '数据治理平台实施经营诊断报告 - 2026年6月',
    reportType: 'diagnosis', reviewerId: 'u1', reviewerName: '张伟',
    submittedBy: 'AI Agent', submittedAt: '2026-06-13T14:25:00Z', urgency: 'high'
  },
  {
    id: 'rv3', reportId: 'rep3', reportTitle: '合规审计咨询项目月报 - 2026年6月',
    reportType: 'monthly', reviewerId: 'u1', reviewerName: '张伟',
    submittedBy: 'AI Agent', submittedAt: '2026-06-12T09:20:00Z', urgency: 'high'
  },
  {
    id: 'rv4', reportId: 'rep4', reportTitle: '智慧园区数字化平台月报 - 2026年6月',
    reportType: 'monthly', reviewerId: 'u1', reviewerName: '张伟',
    result: 'approved', comments: '报告内容准确，数据与实际一致。同意发布。',
    submittedBy: 'AI Agent', submittedAt: '2026-06-10T11:05:00Z', reviewedAt: '2026-06-11T14:30:00Z', urgency: 'low'
  },
  {
    id: 'rv5', reportId: 'rep5', reportTitle: '智能运维监控平台月报 - 2026年6月',
    reportType: 'monthly', reviewerId: 'u1', reviewerName: '张伟',
    submittedBy: 'AI Agent', submittedAt: '2026-06-11T17:00:00Z', urgency: 'medium'
  },
];

// AI对话数据
export const mockConversations: Conversation[] = [
  { id: 'c1', title: '企业数字化转型咨询项目风险分析', createdAt: '2026-06-12T10:00:00Z', updatedAt: '2026-06-12T10:30:00Z' },
  { id: 'c2', title: '本月项目经营概况', createdAt: '2026-06-10T09:00:00Z', updatedAt: '2026-06-10T09:15:00Z' },
  { id: 'c3', title: '知识库检索：银行系统升级', createdAt: '2026-06-08T14:00:00Z', updatedAt: '2026-06-08T14:10:00Z' },
];

export const mockMessages: Record<string, ChatMessage[]> = {
  c1: [
    {
      id: 'msg1', conversationId: 'c1', role: 'user',
      content: '帮我分析一下企业数字化转型咨询项目的风险情况',
      createdAt: '2026-06-12T10:00:00Z'
    },
    {
      id: 'msg2', conversationId: 'c1', role: 'assistant',
      content: '根据对**企业数字化转型咨询**项目的综合分析，当前风险等级为**5级（极高风险）**。\n\n### 风险因素分析\n\n| 因素 | 贡献度 | 详情 |\n|------|--------|------|\n| 成本超支 | 35% | 实际支出31万，超出预算3万(10.7%) |\n| 质量问题 | 30% | 5个质量问题待修复，客户已投诉 |\n| 预算偏差 | 25% | 预算偏差率10.7%，成本控制失效 |\n| 客户投诉 | 10% | 客户对交付质量不满，已提出正式投诉 |\n\n### 建议措施\n1. 立即冻结非关键需求变更\n2. 与客户沟通调整交付范围和预算\n3. 加强质量审查，安排第三方质量评估\n4. 增加资深顾问支援\n5. 建立每日站会跟踪质量改进进展\n\n> 数据来源：项目管理系统实时数据 + 知识库风险评估规则',
      agentTrace: [
        { agent: '需求分析Agent', action: '意图识别', input: '帮我分析一下企业数字化转型咨询项目的风险情况', output: '意图：risk_analysis，实体：{project: "企业数字化转型咨询"}', duration: 0.3, timestamp: '2026-06-12T10:00:00Z' },
        { agent: '知识检索Agent', action: 'RAG检索', input: '数字化转型咨询风险评估规则 缓解措施', output: '检索到3条相关知识：风险评估规则、变更管理SOP、客户满意度评估规则', duration: 0.8, timestamp: '2026-06-12T10:00:01Z' },
        { agent: '风险分析Agent', action: '风险评估', input: '项目P002数据 + 知识库上下文', output: '风险等级5级，因素贡献：成本超支35%、质量问题30%、预算偏差25%、客户投诉10%', duration: 1.2, timestamp: '2026-06-12T10:00:02Z' },
      ],
      createdAt: '2026-06-12T10:00:03Z'
    },
    {
      id: 'msg3', conversationId: 'c1', role: 'user',
      content: '成本超支的主要原因是什么？',
      createdAt: '2026-06-12T10:05:00Z'
    },
    {
      id: 'msg4', conversationId: 'c1', role: 'assistant',
      content: '根据项目数据分析，**企业数字化转型咨询**成本超支的主要原因如下：\n\n### 1. 咨询人力投入超预期（占比约50%）\n华润集团业务复杂度高于预期，现状评估阶段投入了更多咨询顾问人力，原计划3名顾问，实际投入5名，增加约1.5万成本。\n\n### 2. 方案设计返工（占比约30%）\n客户在方案设计阶段提出多次修改意见，数字化转型方案经历了2次重大修订，导致约0.9万的返工成本。\n\n### 3. 差旅和驻场费用增加（占比约20%）\n项目驻场时间比预期延长2周，差旅费用增加约0.6万。\n\n> 💡 建议：参考知识库中的**项目变更管理SOP**，加强变更控制，减少非必要返工。同时参考**客户满意度评估规则**，主动与客户沟通期望管理。',
      agentTrace: [
        { agent: '需求分析Agent', action: '意图识别', input: '成本超支的主要原因是什么？', output: '意图：project_query，实体：{project: "P002", topic: "成本分析"}', duration: 0.2, timestamp: '2026-06-12T10:05:00Z' },
        { agent: '知识检索Agent', action: 'RAG检索', input: '咨询项目成本超支原因分析', output: '检索到2条相关知识：变更管理SOP、客户满意度评估规则', duration: 0.6, timestamp: '2026-06-12T10:05:01Z' },
      ],
      createdAt: '2026-06-12T10:05:02Z'
    },
  ],
  c2: [
    {
      id: 'msg5', conversationId: 'c2', role: 'user',
      content: '本月公司项目整体经营情况如何？',
      createdAt: '2026-06-10T09:00:00Z'
    },
    {
      id: 'msg6', conversationId: 'c2', role: 'assistant',
      content: '以下是2026年6月公司项目经营概况：\n\n### 项目总览\n- 项目总数：**8个**\n- 进行中：**6个** | 规划中：**2个**\n- 高风险项目：**2个**（企业数字化转型咨询、数据治理平台实施）\n\n### 经营指标\n- 平均项目利润率：**15.2%**\n- 总预算：277万 | 总支出：201万 | 预算执行率：72.6%\n- 成本超支项目：1个（企业数字化转型咨询+10.7%）\n\n### 需要关注\n1. 🔴 企业数字化转型咨询（P002）和数据治理平台实施（P005）风险等级5级，需立即干预\n2. 🟡 合规审计咨询项目（P006）风险等级4级，进度紧迫需关注\n3. 🟡 智慧园区数字化平台（P001）风险等级3级，进度消耗偏快\n4. 🟢 产品质量检测系统、科技展览策划、环境检测数据平台风险等级1级，进展正常\n\n> 建议优先处理高风险项目的成本和质量问题，详见各项目诊断报告。',
      agentTrace: [
        { agent: '需求分析Agent', action: '意图识别', input: '本月公司项目整体经营情况如何？', output: '意图：project_query，实体：{scope: "all", period: "current_month"}', duration: 0.3, timestamp: '2026-06-10T09:00:00Z' },
        { agent: '知识检索Agent', action: 'RAG检索', input: '项目经营分析报告模板', output: '检索到1条相关知识：项目经营诊断报告模板', duration: 0.5, timestamp: '2026-06-10T09:00:01Z' },
      ],
      createdAt: '2026-06-10T09:00:02Z'
    },
  ],
  c3: [
    {
      id: 'msg7', conversationId: 'c3', role: 'user',
      content: '查找银行核心系统升级相关的案例和经验',
      createdAt: '2026-06-08T14:00:00Z'
    },
    {
      id: 'msg8', conversationId: 'c3', role: 'assistant',
      content: '根据语义检索，找到以下与**银行核心系统升级**相关的知识条目：\n\n### 1. 银行核心系统升级最佳实践 📋案例\n> 本项目总结了工商银行核心系统升级的关键经验：分阶段迁移策略、双轨并行运行、回滚机制建立等。\n\n**关键要点：**\n- 分阶段迁移：先外围后核心\n- 双轨并行运行至少3个月\n- 每个阶段都有明确的回滚点\n- 性能测试覆盖峰值场景的1.5倍\n- 数据迁移需做全量校验\n\n### 2. 金融行业数据安全合规实践 📋案例\n> 金融行业数据安全合规要点，包括数据分级、加密传输、访问控制等。\n\n### 3. 项目风险评估规则 📏规则\n> 风险评估公式和预警阈值，适用于银行类项目。\n\n---\n*共检索到3条相关知识，按相关度排序。来源：知识库案例库、规则库*',
      agentTrace: [
        { agent: '需求分析Agent', action: '意图识别', input: '查找银行核心系统升级相关的案例和经验', output: '意图：knowledge_search，实体：{topic: "银行核心系统升级", type: "case"}', duration: 0.2, timestamp: '2026-06-08T14:00:00Z' },
        { agent: '知识检索Agent', action: 'RAG语义检索', input: '银行核心系统升级 案例 经验', output: '检索到3条相关知识（相关度：0.95, 0.82, 0.71）', duration: 0.9, timestamp: '2026-06-08T14:00:01Z' },
      ],
      createdAt: '2026-06-08T14:00:02Z'
    },
  ],
};

// 驾驶舱KPI
export const mockDashboardKPI: DashboardKPI = {
  totalProjects: 8,
  activeProjects: 6,
  highRiskProjects: 2,
  avgProfitRate: 15.2,
};

// 成本趋势数据（万元）
export const mockCostTrend: CostTrendData[] = [
  { month: '2026-01', budget: 45, actual: 42 },
  { month: '2026-02', budget: 52, actual: 50 },
  { month: '2026-03', budget: 68, actual: 72 },
  { month: '2026-04', budget: 85, actual: 88 },
  { month: '2026-05', budget: 92, actual: 98 },
  { month: '2026-06', budget: 95, actual: 102 },
];

// 风险等级分布
export const mockRiskDistribution: RiskDistribution[] = [
  { level: '1级-低风险', count: 3, color: '#22C55E' },
  { level: '2级-较低风险', count: 1, color: '#86EFAC' },
  { level: '3级-中等风险', count: 1, color: '#F59E0B' },
  { level: '4级-高风险', count: 1, color: '#FB923C' },
  { level: '5级-极高风险', count: 2, color: '#EF4444' },
];

// 客户行业分布
export const mockIndustryDistribution: IndustryDistribution[] = [
  { industry: '科技服务', count: 3, percentage: 37.5 },
  { industry: '咨询交付', count: 2, percentage: 25 },
  { industry: '检测服务', count: 2, percentage: 25 },
  { industry: '展览策划', count: 1, percentage: 12.5 },
];
