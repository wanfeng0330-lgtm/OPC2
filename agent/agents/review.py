# agents/review.py
"""审核智能体

负责判断报告内容是否需要人工审核，
创建审核任务并跟踪审核状态。
"""

import json
import logging
import time
import re
from typing import Optional

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from pydantic_settings import BaseSettings

from graph.state import AgentState, AgentTrace
from prompts import load_prompt

logger = logging.getLogger(__name__)


class ReviewAgentConfig(BaseSettings):
    """审核智能体配置"""

    openai_api_key: str = ""
    openai_api_base: str = "https://api.openai.com/v1"
    model_name: str = "gpt-4o-mini"
    temperature: float = 0.1
    max_tokens: int = 1000

    # 审核规则阈值
    high_risk_threshold: float = 50.0  # 高风险阈值
    budget_threshold: float = 5000000.0  # 大额预算阈值（500万）
    deviation_threshold: float = 0.2  # 数据偏差阈值

    class Config:
        env_file = ".env"


class ReviewAgent:
    """审核智能体

    基于规则和LLM判断报告是否需要人工审核。
    """

    def __init__(self, config: Optional[ReviewAgentConfig] = None):
        """初始化审核智能体

        Args:
            config: 智能体配置
        """
        self.config = config or ReviewAgentConfig()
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
            logger.info(f"审核智能体初始化完成, 模型: {self.config.model_name}")
        return self._llm

    @property
    def system_prompt(self) -> str:
        """懒加载系统提示词"""
        if self._system_prompt is None:
            self._system_prompt = load_prompt("review")
        return self._system_prompt

    async def __call__(self, state: AgentState) -> AgentState:
        """执行审核判断

        Args:
            state: 当前工作流状态

        Returns:
            更新后的状态，包含needs_review和review_status
        """
        start_time = time.time()
        report_content = state.get("report_content", {})
        risk_analysis = state.get("risk_analysis")
        project_data = state.get("project_data", {})

        try:
            # 基于规则的审核检查
            rule_result = self._rule_based_review(
                report_content=report_content,
                risk_analysis=risk_analysis,
                project_data=project_data,
            )

            # 如果规则检查需要审核，直接返回
            if rule_result["needs_review"]:
                new_state: AgentState = {
                    **state,
                    "needs_review": True,
                    "review_status": "pending",
                    "review_reason": rule_result["review_reason"],
                }
            else:
                # 使用LLM进行更精细的判断
                llm_result = await self._llm_based_review(
                    report_content=report_content,
                    risk_analysis=risk_analysis,
                )

                new_state = {
                    **state,
                    "needs_review": llm_result["needs_review"],
                    "review_status": "pending" if llm_result["needs_review"] else "none",
                    "review_reason": llm_result.get("review_reason"),
                }

            # 记录执行轨迹
            duration_ms = (time.time() - start_time) * 1000
            trace: AgentTrace = {
                "agent_name": "review",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "input_data": {
                    "report_type": report_content.get("report_type"),
                    "has_risk_analysis": risk_analysis is not None,
                },
                "output_data": {
                    "needs_review": new_state.get("needs_review"),
                    "review_status": new_state.get("review_status"),
                },
                "duration_ms": duration_ms,
            }
            new_state["agent_trace"] = new_state.get("agent_trace", []) + [trace]

            logger.info(
                f"审核判断完成, 需要审核: {new_state.get('needs_review')}, "
                f"状态: {new_state.get('review_status')}, "
                f"耗时: {duration_ms:.2f}ms"
            )

            return new_state

        except Exception as e:
            logger.error(f"审核判断失败: {e}")
            error_state: AgentState = {
                **state,
                "needs_review": True,  # 出错时默认需要审核
                "review_status": "pending",
                "error": f"审核判断失败: {str(e)}",
                "error_agent": "review",
            }
            return error_state

    def _rule_based_review(
        self,
        report_content: dict,
        risk_analysis: Optional[dict],
        project_data: dict,
    ) -> dict:
        """基于规则的审核检查

        Args:
            report_content: 报告内容
            risk_analysis: 风险分析结果
            project_data: 项目数据

        Returns:
            审核结果字典
        """
        # 检查1：高风险项目
        if risk_analysis:
            risk_level = risk_analysis.get("risk_level", "")
            if risk_level in ("high", "critical"):
                return {
                    "needs_review": True,
                    "review_reason": f"项目风险等级为'{risk_level}'，需要人工审核",
                }

            total_score = risk_analysis.get("total_score", 0)
            if total_score >= self.config.high_risk_threshold:
                return {
                    "needs_review": True,
                    "review_reason": f"风险评分({total_score:.1f})超过阈值，需要审核",
                }

        # 检查2：大额预算项目
        budget = project_data.get("budget", 0)
        if budget > self.config.budget_threshold:
            return {
                "needs_review": True,
                "review_reason": f"项目预算({budget:.0f})超过阈值，需要审核",
            }

        # 检查3：预算超支超过10%
        cost = project_data.get("cost", 0)
        if budget > 0:
            overrun_rate = (cost - budget) / budget
            if overrun_rate > 0.1:
                return {
                    "needs_review": True,
                    "review_reason": f"项目预算超支{overrun_rate*100:.1f}%，需要审核",
                }

        # 检查4：报告章节标记需要审核
        for section in report_content.get("sections", []):
            if section.get("needs_review", False):
                return {
                    "needs_review": True,
                    "review_reason": f"章节'{section.get('title')}'需要审核",
                }

        return {"needs_review": False, "review_reason": None}

    async def _llm_based_review(
        self,
        report_content: dict,
        risk_analysis: Optional[dict],
    ) -> dict:
        """使用LLM进行审核判断

        Args:
            report_content: 报告内容
            risk_analysis: 风险分析结果

        Returns:
            审核结果字典
        """
        prompt = f"""
请判断以下报告是否需要人工审核。

## 报告信息
类型: {report_content.get('report_type')}
标题: {report_content.get('title')}
摘要: {report_content.get('summary', '')[:200]}

## 章节概览
"""
        for section in report_content.get("sections", []):
            prompt += f"\n- {section.get('title')}: {section.get('content', '')[:100]}..."

        if risk_analysis:
            prompt += f"""
## 风险分析
风险等级: {risk_analysis.get('risk_level')}
综合得分: {risk_analysis.get('total_score')}
"""

        prompt += """

请以JSON格式输出审核判断结果：
{
  "needs_review": true/false,
  "review_reason": "审核原因（如需审核）",
  "review_points": ["需要关注的点1", "需要关注的点2"]
}
"""

        try:
            messages = [
                SystemMessage(content=self.system_prompt),
                HumanMessage(content=prompt),
            ]
            response = await self.llm.ainvoke(messages)
            content = response.content

            # 解析响应
            result = self._parse_response(content)
            return result

        except Exception as e:
            logger.error(f"LLM审核判断失败: {e}")
            return {"needs_review": False, "review_reason": None}

    def _parse_response(self, content: str) -> dict:
        """解析LLM响应"""
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            pass

        json_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", content)
        if json_match:
            try:
                return json.loads(json_match.group(1))
            except json.JSONDecodeError:
                pass

        return {"needs_review": False, "review_reason": None}


def review_node(state: AgentState) -> AgentState:
    """审核节点函数（同步包装器）"""
    import asyncio

    agent = ReviewAgent()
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