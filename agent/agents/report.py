# agents/report.py
"""报告生成智能体

负责根据项目数据和风险分析结果生成结构化报告。
"""

import json
import logging
import time
import re
from typing import Optional
from datetime import datetime

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from pydantic_settings import BaseSettings

from graph.state import AgentState, AgentTrace, ReportContent, ReportSection
from tools.project_tools import query_project, get_project_progress
from tools.report_tools import generate_report, get_report_template
from prompts import load_prompt

logger = logging.getLogger(__name__)


class ReportAgentConfig(BaseSettings):
    """报告生成智能体配置"""

    openai_api_key: str = ""
    openai_api_base: str = "https://api.openai.com/v1"
    model_name: str = "gpt-4o-mini"
    temperature: float = 0.3
    max_tokens: int = 4000

    class Config:
        env_file = ".env"


class ReportAgent:
    """报告生成智能体

    支持3种报告类型：诊断报告、月报、复盘报告。
    使用知识库模板结构化报告内容。
    """

    def __init__(self, config: Optional[ReportAgentConfig] = None):
        """初始化报告生成智能体

        Args:
            config: 智能体配置
        """
        self.config = config or ReportAgentConfig()
        self._llm: Optional[ChatOpenAI] = None
        self._system_prompt: Optional[str] = None

    @property
    def llm(self) -> ChatOpenAI:
        """懒加载LLM实例"""
        if self._llm is None:
            self._llm = ChatOpenAI(
                api_key=self.config.openai_api_key,
                base_url=self.config.openai_api_base,
                model=self.config.model_name,
                temperature=self.config.temperature,
                max_tokens=self.config.max_tokens,
            )
            logger.info(f"报告生成智能体初始化完成, 模型: {self.config.model_name}")
        return self._llm

    @property
    def system_prompt(self) -> str:
        """懒加载系统提示词"""
        if self._system_prompt is None:
            self._system_prompt = load_prompt("report")
        return self._system_prompt

    async def __call__(self, state: AgentState) -> AgentState:
        """执行报告生成

        Args:
            state: 当前工作流状态

        Returns:
            更新后的状态，包含report_content和needs_review
        """
        start_time = time.time()
        entities = state.get("entities", {})
        project_data = state.get("project_data", {})
        risk_analysis = state.get("risk_analysis")
        knowledge_context = state.get("knowledge_context", [])

        try:
            # 确定报告类型
            report_type = entities.get("report_type", "diagnosis")
            project_name = entities.get("project_name", "")

            # 获取报告模板
            template = get_report_template.invoke(report_type)
            if "error" in template:
                logger.warning(f"获取报告模板失败: {template.get('error')}")
                template = self._get_default_template(report_type)

            # 获取项目数据
            if not project_data and project_name:
                project_data = query_project.invoke(project_name)

            # 获取项目进度
            progress_data = {}
            if project_data.get("id"):
                progress_data = get_project_progress.invoke(project_data["id"])

            # 使用LLM生成报告
            report = await self._generate_report(
                report_type=report_type,
                template=template,
                project_data=project_data,
                progress_data=progress_data,
                risk_analysis=risk_analysis,
                knowledge_context=knowledge_context,
            )

            # 判断是否需要审核
            needs_review = self._check_needs_review(report, risk_analysis)

            # 更新状态
            new_state: AgentState = {
                **state,
                "project_data": project_data,
                "report_content": report,
                "needs_review": needs_review,
                "review_status": "pending" if needs_review else "none",
            }

            # 记录执行轨迹
            duration_ms = (time.time() - start_time) * 1000
            trace: AgentTrace = {
                "agent_name": "report",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "input_data": {
                    "report_type": report_type,
                    "project_name": project_name,
                },
                "output_data": {
                    "report_id": report.get("report_id", ""),
                    "sections": len(report.get("sections", [])),
                    "needs_review": needs_review,
                },
                "duration_ms": duration_ms,
            }
            new_state["agent_trace"] = new_state.get("agent_trace", []) + [trace]

            logger.info(
                f"报告生成完成, 类型: {report_type}, "
                f"章节数: {len(report.get('sections', []))}, "
                f"需要审核: {needs_review}, "
                f"耗时: {duration_ms:.2f}ms"
            )

            return new_state

        except Exception as e:
            logger.error(f"报告生成失败: {e}")
            error_state: AgentState = {
                **state,
                "report_content": None,
                "error": f"报告生成失败: {str(e)}",
                "error_agent": "report",
            }
            return error_state

    async def _generate_report(
        self,
        report_type: str,
        template: dict,
        project_data: dict,
        progress_data: dict,
        risk_analysis: Optional[dict],
        knowledge_context: list,
    ) -> ReportContent:
        """生成报告内容

        Args:
            report_type: 报告类型
            template: 报告模板
            project_data: 项目数据
            progress_data: 进度数据
            risk_analysis: 风险分析结果
            knowledge_context: 知识上下文

        Returns:
            报告内容字典
        """
        # 构建报告生成提示
        prompt = self._build_prompt(
            report_type=report_type,
            template=template,
            project_data=project_data,
            progress_data=progress_data,
            risk_analysis=risk_analysis,
            knowledge_context=knowledge_context,
        )

        # 调用LLM生成报告
        messages = [
            SystemMessage(content=self.system_prompt),
            HumanMessage(content=prompt),
        ]
        response = await self.llm.ainvoke(messages)
        content = response.content

        # 解析LLM响应
        report_dict = self._parse_response(content)

        # 构建报告结构
        report: ReportContent = {
            "report_type": report_type,
            "title": report_dict.get("title", self._default_title(report_type, project_data)),
            "generated_at": datetime.now().isoformat(),
            "project_info": {
                "name": project_data.get("name", "未知项目"),
                "id": project_data.get("id", ""),
                "status": project_data.get("status", "未知"),
            },
            "sections": report_dict.get("sections", []),
            "summary": report_dict.get("summary", ""),
        }

        return report

    def _build_prompt(
        self,
        report_type: str,
        template: dict,
        project_data: dict,
        progress_data: dict,
        risk_analysis: Optional[dict],
        knowledge_context: list,
    ) -> str:
        """构建报告生成提示"""
        template_info = template.get("template", template)
        sections_info = template_info.get("sections", [])

        sections_desc = "\n".join([
            f"- {s.get('title')}: {s.get('description', '')} "
            f"{'(必填)' if s.get('required') else '(可选)'}"
            for s in sections_info
        ])

        knowledge_text = ""
        if knowledge_context:
            knowledge_text = "\n相关知识:\n" + "\n".join([
                f"[{i+1}] {doc.page_content[:200]}..."
                for i, doc in enumerate(knowledge_context[:3])
            ])

        risk_text = "无风险分析数据"
        if risk_analysis:
            risk_text = f"""
风险等级: {risk_analysis.get('risk_level')}
综合得分: {risk_analysis.get('total_score')}
主要因子: {json.dumps(risk_analysis.get('factors', [])[:2], ensure_ascii=False)}
建议: {json.dumps(risk_analysis.get('mitigation_suggestions', []), ensure_ascii=False)}
"""

        prompt = f"""
请根据以下信息生成一份{report_type}类型的报告。

## 报告模板
报告名称: {template_info.get('name', report_type)}
描述: {template_info.get('description', '')}

要求的章节:
{sections_desc}

## 项目数据
名称: {project_data.get('name', '未知项目')}
状态: {project_data.get('status', '未知')}
预算: {project_data.get('budget', 0)}
成本: {project_data.get('cost', 0)}
进度: {project_data.get('progress', 0)}%
负责人: {project_data.get('manager', '未知')}

## 进度数据
总体进度: {progress_data.get('overall_progress', 0)}%
里程碑: {json.dumps(progress_data.get('milestones', []), ensure_ascii=False)}
状态: {progress_data.get('schedule_status', '未知')}

## 风险分析
{risk_text}

{knowledge_text}

请以JSON格式输出报告，包含以下字段：
- title: 报告标题
- sections: 章节数组，每个章节包含title和content
- summary: 报告摘要（200字以内）
"""
        return prompt

    def _parse_response(self, content: str) -> dict:
        """解析LLM响应"""
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            pass

        # 尝试从markdown代码块提取
        json_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", content)
        if json_match:
            try:
                return json.loads(json_match.group(1))
            except json.JSONDecodeError:
                pass

        # 默认结构
        return {
            "title": "项目报告",
            "sections": [
                {"title": "报告内容", "content": content, "needs_review": False}
            ],
            "summary": content[:200] if len(content) > 200 else content,
        }

    def _default_title(self, report_type: str, project_data: dict) -> str:
        """生成默认标题"""
        project_name = project_data.get("name", "项目")
        date_str = datetime.now().strftime("%Y年%m月")

        titles = {
            "diagnosis": f"{project_name}诊断报告",
            "monthly": f"{project_name}{date_str}月报",
            "retrospective": f"{project_name}复盘报告",
        }
        return titles.get(report_type, f"{project_name}报告")

    def _get_default_template(self, report_type: str) -> dict:
        """获取默认模板"""
        return {
            "report_type": report_type,
            "template": {
                "name": f"{report_type}报告",
                "sections": [
                    {"title": "概况", "required": True},
                    {"title": "分析", "required": True},
                    {"title": "建议", "required": False},
                ],
            },
        }

    def _check_needs_review(
        self,
        report: ReportContent,
        risk_analysis: Optional[dict],
    ) -> bool:
        """检查报告是否需要审核"""
        # 检查风险等级
        if risk_analysis:
            risk_level = risk_analysis.get("risk_level", "")
            if risk_level in ("high", "critical"):
                return True

        # 检查章节内容
        for section in report.get("sections", []):
            if section.get("needs_review", False):
                return True

        return False


def report_node(state: AgentState) -> AgentState:
    """报告生成节点函数（同步包装器）"""
    import asyncio

    agent = ReportAgent()
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            import concurrent.futures

            with concurrent.futures.ThreadPoolExecutor() as executor:
                future = executor.submit(asyncio.run, agent(state))
                return future.result()
        else:
            return loop.run_until_complete(agent(state))
    except RuntimeError:
        return asyncio.run(agent(state))