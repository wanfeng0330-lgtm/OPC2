# agents/risk.py
"""风险分析智能体

负责对项目进行风险评估，生成可解释的风险分析报告。
"""

import json
import logging
import time
import re
from typing import Optional

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from pydantic_settings import BaseSettings

from graph.state import AgentState, AgentTrace, RiskAnalysisResult
from tools.project_tools import query_project
from tools.risk_tools import assess_risk, get_risk_trend
from prompts import load_prompt

logger = logging.getLogger(__name__)


class RiskAgentConfig(BaseSettings):
    """风险分析智能体配置"""

    openai_api_key: str = ""
    openai_api_base: str = "https://api.openai.com/v1"
    model_name: str = "gpt-4o-mini"
    temperature: float = 0.2
    max_tokens: int = 2000

    # 风险评分权重
    weight_budget_deviation: float = 0.3
    weight_cost_overrun: float = 0.25
    weight_schedule_delay: float = 0.25
    weight_quality_issues: float = 0.2

    class Config:
        env_file = ".env"


class RiskAgent:
    """风险分析智能体

    获取项目数据，计算风险评分，生成可解释的风险分析报告。
    """

    def __init__(self, config: Optional[RiskAgentConfig] = None):
        """初始化风险分析智能体

        Args:
            config: 智能体配置
        """
        self.config = config or RiskAgentConfig()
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
            logger.info(f"风险分析智能体初始化完成, 模型: {self.config.model_name}")
        return self._llm

    @property
    def system_prompt(self) -> str:
        """懒加载系统提示词"""
        if self._system_prompt is None:
            self._system_prompt = load_prompt("risk")
        return self._system_prompt

    async def __call__(self, state: AgentState) -> AgentState:
        """执行风险分析

        Args:
            state: 当前工作流状态

        Returns:
            更新后的状态，包含risk_analysis
        """
        start_time = time.time()
        entities = state.get("entities", {})
        knowledge_context = state.get("knowledge_context", [])
        knowledge_scores = state.get("knowledge_scores", [])

        try:
            # 获取项目名称或ID
            project_name = entities.get("project_name", "")
            project_id = entities.get("project_id", "")

            # 查询项目数据
            project_data = {}
            if project_id:
                # 直接使用ID查询
                project_data = self._get_project_by_id(project_id)
            elif project_name:
                # 通过名称查询
                project_data = query_project.invoke(project_name)

            # 获取风险评估数据
            risk_data = assess_risk.invoke(project_data.get("id", ""))

            # 计算风险评分
            risk_result = self._calculate_risk(project_data, risk_data)

            # 获取风险趋势
            trend_data = {}
            if project_data.get("id"):
                trend_data = get_risk_trend.invoke(project_data["id"])

            # 使用LLM生成可解释分析
            knowledge_text = self._format_knowledge(knowledge_context, knowledge_scores)
            explanation = await self._generate_explanation(
                project_data=project_data,
                risk_result=risk_result,
                trend_data=trend_data,
                knowledge_text=knowledge_text,
            )

            # 合并结果
            risk_result["explanation"] = explanation
            risk_result["trend"] = trend_data.get("trend_direction", "stable")
            risk_result["trend_explanation"] = self._explain_trend(trend_data)

            # 更新状态
            new_state: AgentState = {
                **state,
                "project_data": project_data,
                "risk_analysis": risk_result,
            }

            # 记录执行轨迹
            duration_ms = (time.time() - start_time) * 1000
            trace: AgentTrace = {
                "agent_name": "risk",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "input_data": {
                    "project_name": project_name,
                    "project_id": project_id,
                },
                "output_data": {
                    "risk_level": risk_result.get("risk_level"),
                    "total_score": risk_result.get("total_score"),
                },
                "duration_ms": duration_ms,
            }
            new_state["agent_trace"] = new_state.get("agent_trace", []) + [trace]

            logger.info(
                f"风险分析完成, 项目: {project_name or project_id}, "
                f"风险等级: {risk_result.get('risk_level')}, "
                f"总分: {risk_result.get('total_score'):.2f}, "
                f"耗时: {duration_ms:.2f}ms"
            )

            return new_state

        except Exception as e:
            logger.error(f"风险分析失败: {e}")
            error_state: AgentState = {
                **state,
                "risk_analysis": None,
                "error": f"风险分析失败: {str(e)}",
                "error_agent": "risk",
            }
            return error_state

    def _get_project_by_id(self, project_id: str) -> dict:
        """通过ID获取项目数据"""
        # 这里简化处理，实际应调用API
        return {"id": project_id}

    def _calculate_risk(
        self,
        project_data: dict,
        risk_data: dict,
    ) -> dict:
        """计算风险评分

        使用加权公式计算综合风险评分。

        Args:
            project_data: 项目数据
            risk_data: 风险数据

        Returns:
            风险分析结果
        """
        # 获取各因子得分（假设风险数据已包含）
        budget_deviation = risk_data.get("budget_deviation", 0)
        cost_overrun = risk_data.get("cost_overrun", 0)
        schedule_delay = risk_data.get("schedule_delay", 0)
        quality_issues = risk_data.get("quality_issues", 0)

        # 计算加权得分
        w1 = self.config.weight_budget_deviation
        w2 = self.config.weight_cost_overrun
        w3 = self.config.weight_schedule_delay
        w4 = self.config.weight_quality_issues

        total_score = (
            w1 * budget_deviation +
            w2 * cost_overrun +
            w3 * schedule_delay +
            w4 * quality_issues
        )

        # 确定风险等级
        if total_score >= 75:
            risk_level = "critical"
        elif total_score >= 50:
            risk_level = "high"
        elif total_score >= 25:
            risk_level = "medium"
        else:
            risk_level = "low"

        # 计算各因子贡献度
        factors = [
            {
                "factor_name": "预算偏差",
                "weight": w1,
                "score": budget_deviation,
                "contribution": w1 * budget_deviation,
                "description": f"预算偏差率为{budget_deviation:.1f}%",
            },
            {
                "factor_name": "成本超支",
                "weight": w2,
                "score": cost_overrun,
                "contribution": w2 * cost_overrun,
                "description": f"成本超支率为{cost_overrun:.1f}%",
            },
            {
                "factor_name": "进度延迟",
                "weight": w3,
                "score": schedule_delay,
                "contribution": w3 * schedule_delay,
                "description": f"进度延迟率为{schedule_delay:.1f}%",
            },
            {
                "factor_name": "质量问题",
                "weight": w4,
                "score": quality_issues,
                "contribution": w4 * quality_issues,
                "description": f"质量问题评分为{quality_issues:.1f}",
            },
        ]

        # 按贡献度排序
        factors.sort(key=lambda x: x["contribution"], reverse=True)

        # 生成缓解建议（基础版，后续由LLM增强）
        suggestions = self._generate_basic_suggestions(factors, risk_level)

        return {
            "risk_level": risk_level,
            "total_score": round(total_score, 2),
            "factors": factors,
            "mitigation_suggestions": suggestions,
        }

    def _generate_basic_suggestions(
        self,
        factors: list[dict],
        risk_level: str,
    ) -> list[str]:
        """生成基础缓解建议"""
        suggestions = []

        for factor in factors[:2]:  # 只针对主要因子
            if factor["contribution"] > 20:
                if factor["factor_name"] == "预算偏差":
                    suggestions.append(
                        "建议重新审视预算分配，分析偏差原因并调整预算计划"
                    )
                elif factor["factor_name"] == "成本超支":
                    suggestions.append(
                        "建议加强成本控制，识别超支项目并制定节约措施"
                    )
                elif factor["factor_name"] == "进度延迟":
                    suggestions.append(
                        "建议评估进度风险，考虑增加资源或调整里程碑"
                    )
                elif factor["factor_name"] == "质量问题":
                    suggestions.append(
                        "建议加强质量管理，进行缺陷分析并制定改进措施"
                    )

        if risk_level in ("high", "critical"):
            suggestions.insert(
                0, "该项目风险较高，建议立即启动风险应对机制"
            )

        return suggestions

    def _format_knowledge(
        self,
        knowledge_context: list,
        knowledge_scores: list,
    ) -> str:
        """格式化知识上下文"""
        if not knowledge_context:
            return ""

        parts = []
        for i, doc in enumerate(knowledge_context):
            score = knowledge_scores[i] if i < len(knowledge_scores) else 0
            source = doc.metadata.get("source", "未知")
            parts.append(
                f"[{i+1}] {doc.page_content}\n"
                f"   (来源: {source}, 相关度: {score:.2f})"
            )

        return "\n".join(parts)

    async def _generate_explanation(
        self,
        project_data: dict,
        risk_result: dict,
        trend_data: dict,
        knowledge_text: str,
    ) -> str:
        """使用LLM生成可解释的风险分析"""
        prompt = f"""
项目名称: {project_data.get('name', '未知')}
项目状态: {project_data.get('status', '未知')}

风险分析结果:
- 风险等级: {risk_result.get('risk_level')}
- 综合得分: {risk_result.get('total_score')}

各因子贡献:
{json.dumps(risk_result.get('factors', []), ensure_ascii=False, indent=2)}

趋势数据:
- 趋势方向: {trend_data.get('trend_direction', '稳定')}

相关知识:
{knowledge_text if knowledge_text else '无相关知识'}

请根据以上数据，生成一段简明的风险分析说明（200字以内），解释为什么风险等级是这个级别，主要驱动因素是什么，以及建议采取什么措施。
"""

        try:
            messages = [
                SystemMessage(content=self.system_prompt),
                HumanMessage(content=prompt),
            ]
            response = await self.llm.ainvoke(messages)
            return response.content
        except Exception as e:
            logger.error(f"生成风险说明失败: {e}")
            return "风险分析说明生成失败，请参考因子贡献数据。"

    def _explain_trend(self, trend_data: dict) -> str:
        """解释风险趋势"""
        direction = trend_data.get("trend_direction", "stable")
        if direction == "increasing":
            return "风险呈上升趋势，需要加强关注"
        elif direction == "decreasing":
            return "风险呈下降趋势，当前措施有效"
        else:
            return "风险保持稳定"


def risk_node(state: AgentState) -> AgentState:
    """风险分析节点函数（同步包装器）"""
    import asyncio

    agent = RiskAgent()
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