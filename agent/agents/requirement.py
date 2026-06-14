# agents/requirement.py
"""需求分析智能体

负责理解用户查询意图，提取实体信息，并决定后续处理路由。
使用GPT-4o-mini进行快速意图分类。
"""

import json
import logging
import time
from typing import Optional

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from pydantic_settings import BaseSettings

from graph.state import AgentState, AgentTrace
from prompts import load_prompt

logger = logging.getLogger(__name__)


class RequirementAgentConfig(BaseSettings):
    """需求分析智能体配置"""

    openai_api_key: str = ""
    openai_api_base: str = "https://api.openai.com/v1"
    model_name: str = "gpt-4o-mini"
    temperature: float = 0.1
    max_tokens: int = 1000

    class Config:
        env_file = ".env"


class RequirementAgent:
    """需求分析智能体

    使用大语言模型进行意图识别和实体提取，输出路由决策。
    """

    def __init__(self, config: Optional[RequirementAgentConfig] = None):
        """初始化需求分析智能体

        Args:
            config: 智能体配置，为None时从环境变量加载
        """
        self.config = config or RequirementAgentConfig()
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
            logger.info(
                f"需求分析智能体初始化完成, 模型: {self.config.model_name}"
            )
        return self._llm

    @property
    def system_prompt(self) -> str:
        """懒加载系统提示词"""
        if self._system_prompt is None:
            self._system_prompt = load_prompt("requirement")
        return self._system_prompt

    async def __call__(self, state: AgentState) -> AgentState:
        """执行需求分析

        Args:
            state: 当前工作流状态

        Returns:
            更新后的状态，包含intent、entities、routing_decision
        """
        start_time = time.time()
        query = state["query"]

        try:
            # 构建消息
            messages = [
                SystemMessage(content=self.system_prompt),
                HumanMessage(content=f"请分析以下用户查询：\n\n{query}"),
            ]

            # 调用LLM
            response = await self.llm.ainvoke(messages)
            content = response.content

            # 解析JSON响应
            result = self._parse_response(content)

            # 更新状态
            new_state: AgentState = {
                **state,
                "intent": result.get("intent", "project_query"),
                "entities": result.get("entities", {}),
                "routing_decision": result.get("routing_decision", "project_query"),
            }

            # 记录执行轨迹
            duration_ms = (time.time() - start_time) * 1000
            trace: AgentTrace = {
                "agent_name": "requirement",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "input_data": {"query": query},
                "output_data": result,
                "duration_ms": duration_ms,
            }
            new_state["agent_trace"] = new_state.get("agent_trace", []) + [trace]

            logger.info(
                f"需求分析完成, 意图: {result.get('intent')}, "
                f"置信度: {result.get('confidence')}, 耗时: {duration_ms:.2f}ms"
            )

            return new_state

        except Exception as e:
            logger.error(f"需求分析失败: {e}")
            # 错误时返回默认状态
            error_state: AgentState = {
                **state,
                "intent": "project_query",
                "entities": {},
                "routing_decision": "project_query",
                "error": f"需求分析失败: {str(e)}",
                "error_agent": "requirement",
            }
            return error_state

    def _parse_response(self, content: str) -> dict:
        """解析LLM响应，提取JSON

        Args:
            content: LLM响应内容

        Returns:
            解析后的字典
        """
        try:
            # 尝试直接解析
            return json.loads(content)
        except json.JSONDecodeError:
            pass

        # 尝试从markdown代码块中提取
        import re
        json_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", content)
        if json_match:
            try:
                return json.loads(json_match.group(1))
            except json.JSONDecodeError:
                pass

        # 尝试提取JSON对象
        json_pattern = r"\{[\s\S]*\}"
        match = re.search(json_pattern, content)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass

        logger.warning(f"无法解析LLM响应，使用默认值")
        return {
            "intent": "project_query",
            "entities": {},
            "routing_decision": "project_query",
            "confidence": 0.0,
        }


def requirement_node(state: AgentState) -> AgentState:
    """需求分析节点函数（同步包装器）

    用于LangGraph工作流中的节点定义。

    Args:
        state: 当前工作流状态

    Returns:
        更新后的状态
    """
    import asyncio

    agent = RequirementAgent()
    # 在事件循环中运行异步函数
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            # 如果已有事件循环在运行，创建新任务
            import concurrent.futures

            with concurrent.futures.ThreadPoolExecutor() as executor:
                future = executor.submit(asyncio.run, agent(state))
                return future.result()
        else:
            return loop.run_until_complete(agent(state))
    except RuntimeError:
        # 没有事件循环，直接运行
        return asyncio.run(agent(state))