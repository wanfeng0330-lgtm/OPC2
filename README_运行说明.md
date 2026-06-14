# PM Insight Copilot - 运行说明

## 提交内容

本提交包完成 `需求A_项目管理与经营分析AI助手`。

## 查看文件

- 诊断报告：`outputs/需求A_诊断报告.md`
- 数据与规则处理：`outputs/需求A_数据与规则处理.md`
- 人工复核记录：`outputs/需求A_人工复核记录.md`
- AI沟通过程记录：`evidence/04_ai_process/AI沟通过程记录.md`

## 原型

原型入口为 `prototype/index.html`，Mac 和 Windows 均可用浏览器打开。

原型是一个完整的企业级Web应用，包含以下功能模块：
1. **企业经营驾驶舱**：KPI指标、成本趋势图、风险分布图、实时预警
2. **项目管理中心**：项目列表、详情、甘特图、文档管理
3. **AI智能助手**：自然语言对话、Agent执行路径可视化
4. **知识库中心**：案例库/SOP库/规则库/模板库、RAG语义检索
5. **风险分析中心**：风险热力图、因素贡献分析、可解释风险判断
6. **报告生成中心**：AI生成诊断报告/月报/复盘报告
7. **人工审核中心**：待审核列表、审核面板、审核历史

### 原型打开方式

1. 直接双击 `prototype/index.html` 用浏览器打开
2. 或使用本地服务器：`npx serve prototype -p 8080`，然后访问 `http://localhost:8080`

### 原型技术栈

- 前端：Next.js 16 + TypeScript + Tailwind CSS + shadcn/ui + Recharts
- 后端：FastAPI + SQLAlchemy（原型中为Mock数据演示）
- AI Agent：LangGraph + LangChain + RAG（原型中为模拟Agent执行路径）

## 已知限制

1. 原型使用Mock数据演示，未连接真实数据库和AI后端
2. AI对话功能为预设回复模拟，非真实LLM调用
3. 报告导出（PDF/Word/Excel）功能为UI展示，未实现实际导出
4. 语音输入功能为UI展示，未实现实际语音识别
5. 文件上传功能为UI展示，未实现实际上传
