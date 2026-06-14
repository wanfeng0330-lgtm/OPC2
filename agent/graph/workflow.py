# graph/workflow.py
"""LangGraph工作流定义

定义多智能体协作的完整工作流，包括节点、边和条件路由。
"""

import logging
from typing import Optional, Any

from langgraph.graph import StateGraph, END

from graph.state import AgentState
from agents.requirement import requirement_node
from agents.knowledge import knowledge_node
from agents.risk import risk_node
from agents.report import report_node
from agents.review import review_node

logger = logging.getLogger(__name__)


def route_by_intent(state: AgentState) -> str:
    """根据意图路由到不同的处理节点

    Args:
        state: 当前工作流状态

    Returns:
        下一个节点名称
    """
    intent = state.get("intent", "project_query")

    # 检查是否有错误
    if state.get("error"):
        return "error_handler"

    routing_map = {
        "project_query": "knowledge",  # 项目查询也需要知识检索
        "risk_analysis": "knowledge",  # 风险分析先检索知识
        "report_generation": "knowledge",  # 报告生成先检索知识
        "knowledge_search": "knowledge",  # 知识检索直接处理
    }

    next_node = routing_map.get(intent, "knowledge")
    logger.info(f"路由决策: 意图={intent}, 下一节点={next_node}")
    return next_node


def route_after_knowledge(state: AgentState) -> str:
    """知识检索后的路由决策

    Args:
        state: 当前工作流状态

    Returns:
        下一个节点名称
    """
    intent = state.get("intent", "project_query")

    if state.get("error"):
        return "error_handler"

    routing_map = {
        "project_query": "format_response",
        "risk_analysis": "risk",
        "report_generation": "report",
        "knowledge_search": "format_response",
    }

    next_node = routing_map.get(intent, "format_response")
    logger.info(f"知识检索后路由: 意图={intent}, 下一节点={next_node}")
    return next_node


def route_after_risk(state: AgentState) -> str:
    """风险分析后的路由决策

    Args:
        state: 当前工作流状态

    Returns:
        下一个节点名称
    """
    if state.get("error"):
        return "error_handler"

    intent = state.get("intent", "")
    # 风险分析后直接格式化响应
    return "format_response"


def route_after_report(state: AgentState) -> str:
    """报告生成后的路由决策

    Args:
        state: 当前工作流状态

    Returns:
        下一个节点名称
    """
    if state.get("error"):
        return "error_handler"

    # 报告生成后进行审核
    return "review"


def route_after_review(state: AgentState) -> str:
    """审核后的路由决策

    Args:
        state: 当前工作流状态

    Returns:
        下一个节点名称
    """
    if state.get("error"):
        return "error_handler"

    # 审核后格式化响应
    return "format_response"


def format_response_node(state: AgentState) -> AgentState:
    """格式化响应节点

    将各智能体的输出整合为最终响应。
    """
    import time

    intent = state.get("intent", "project_query")
    start_time = time.time()

    try:
        if intent == "project_query":
            response = _format_project_response(state)
        elif intent == "risk_analysis":
            response = _format_risk_response(state)
        elif intent == "report_generation":
            response = _format_report_response(state)
        elif intent == "knowledge_search":
            response = _format_knowledge_response(state)
        else:
            response = _format_default_response(state)

        new_state: AgentState = {
            **state,
            "final_response": response,
        }

        duration_ms = (time.time() - start_time) * 1000
        trace = {
            "agent_name": "format_response",
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "input_data": {"intent": intent},
            "output_data": {"response_length": len(response)},
            "duration_ms": duration_ms,
        }
        new_state["agent_trace"] = new_state.get("agent_trace", []) + [trace]

        return new_state

    except Exception as e:
        logger.error(f"格式化响应失败: {e}")
        return {
            **state,
            "final_response": f"处理您的请求时出现错误: {str(e)}",
            "error": f"格式化响应失败: {str(e)}",
        }


def error_handler_node(state: AgentState) -> AgentState:
    """错误处理节点

    处理工作流中的错误，生成友好的错误响应。
    """
    error = state.get("error", "未知错误")
    error_agent = state.get("error_agent", "未知")

    response = (
        f"抱歉，处理您的请求时遇到了问题。\n\n"
        f"错误信息: {error}\n"
        f"出错环节: {error_agent}\n\n"
        f"请稍后重试或联系管理员。"
    )

    return {
        **state,
        "final_response": response,
        "review_status": "none",
    }


def _format_project_response(state: AgentState) -> str:
    """格式化项目查询响应"""
    project_data = state.get("project_data", {})
    knowledge_context = state.get("knowledge_context", [])

    parts = []
    if project_data and "error" not in project_data:
        parts.append(f"## 项目信息")
        parts.append(f"- 名称: {project_data.get('name', '未知')}")
        parts.append(f"- 状态: {project_data.get('status', '未知')}")
        parts.append(f"- 预算: {project_data.get('budget', 0):,.0f}")
        parts.append(f"- 成本: {project_data.get('cost', 0):,.0f}")
        parts.append(f"- 进度: {project_data.get('progress', 0)}%")
        parts.append(f"- 负责人: {project_data.get('manager', '未知')}")
    elif project_data.get("error"):
        parts.append(f"项目查询失败: {project_data['error']}")

    if knowledge_context:
        parts.append(f"\n## 相关知识")
        for i, doc in enumerate(knowledge_context[:3], 1):
            source = doc.metadata.get("source", "未知来源")
            parts.append(f"[{i}] {source}: {doc.page_content[:100]}...")

    return "\n".join(parts) if parts else "未找到相关项目信息。"


def _format_risk_response(state: AgentState) -> str:
    """格式化风险分析响应"""
    risk_analysis = state.get("risk_analysis", {})

    if not risk_analysis:
        return "风险评估未能完成，请稍后重试。"

    parts = []
    parts.append("## 风险评估结果")
    parts.append(f"- 风险等级: **{risk_analysis.get('risk_level', '未知')}**")
    parts.append(f"- 综合得分: {risk_analysis.get('total_score', 0):.1f}/100")

    # 各因子贡献
    factors = risk_analysis.get("factors", [])
    if factors:
        parts.append(f"\n### 主要风险因子")
        for factor in factors[:3]:
            parts.append(
                f"- **{factor['factor_name']}**: "
                f"得分 {factor['score']:.1f}, "
                f"贡献度 {factor['contribution']:.1f} "
                f"({factor['description']})"
            )

    # 缓解建议
    suggestions = risk_analysis.get("mitigation_suggestions", [])
    if suggestions:
        parts.append(f"\n### 缓解建议")
        for i, sug in enumerate(suggestions, 1):
            parts.append(f"{i}. {sug}")

    # 可解释性说明
    explanation = risk_analysis.get("explanation", "")
    if explanation:
        parts.append(f"\n### 分析说明")
        parts.append(explanation)

    # 趋势
    trend = risk_analysis.get("trend", "")
    if trend:
        trend_text = risk_analysis.get("trend_explanation", "")
        parts.append(f"\n### 风险趋势")
        parts.append(f"当前趋势: {trend} - {trend_text}")

    return "\n".join(parts)


def _format_report_response(state: AgentState) -> str:
    """格式化报告生成响应"""
    report = state.get("report_content", {})
    needs_review = state.get("needs_review", False)
    review_status = state.get("review_status", "none")

    if not report:
        return "报告生成未能完成，请稍后重试。"

    parts = []
    parts.append(f"## {report.get('title', '项目报告')}")
    parts.append(f"生成时间: {report.get('generated_at', '')}")
    parts.append(f"报告类型: {report.get('report_type', '')}")

    # 摘要
    summary = report.get("summary", "")
    if summary:
        parts.append(f"\n### 摘要")
        parts.append(summary)

    # 各章节
    sections = report.get("sections", [])
    if sections:
        for section in sections:
            title = section.get("title", "")
            content = section.get("content", "")
            needs_r = section.get("needs_review", False)
            review_mark = " ⚠️[待审核]" if needs_r else ""
            parts.append(f"\n### {title}{review_mark}")
            parts.append(content)

    # 审核状态
    if needs_review:
        reason = state.get("review_reason", "")
        parts.append(f"\n---")
        parts.append(f"**审核状态**: 待审核")
        if reason:
            parts.append(f"**审核原因**: {reason}")
    else:
        parts.append(f"\n---")
        parts.append(f"**审核状态**: 无需审核，报告可直接使用")

    return "\n".join(parts)


def _format_knowledge_response(state: AgentState) -> str:
    """格式化知识检索响应"""
    knowledge_context = state.get("knowledge_context", [])
    knowledge_scores = state.get("knowledge_scores", [])

    if not knowledge_context:
        return "未找到相关的知识文档。"

    parts = []
    parts.append("## 知识检索结果")
    parts.append(f"共找到 {len(knowledge_context)} 条相关文档\n")

    for i, doc in enumerate(knowledge_context, 1):
        source = doc.metadata.get("source", "未知来源")
        k_type = doc.metadata.get("knowledge_type", "未知类型")
        score = knowledge_scores[i - 1] if i - 1 < len(knowledge_scores) else 0

        type_labels = {
            "case": "案例",
            "sop": "标准操作规程",
            "rule": "规则制度",
            "template": "模板",
        }
        type_label = type_labels.get(k_type, k_type)

        parts.append(f"### [{i}] {source}")
        parts.append(f"类型: {type_label} | 相关度: {score:.2f}")
        parts.append(f"\n{doc.page_content}\n")

    return "\n".join(parts)


def _format_default_response(state: AgentState) -> str:
    """格式化默认响应"""
    return f"已收到您的请求，但目前无法确定处理方式。请尝试更明确地描述您的需求。"


def compile_workflow() -> StateGraph:
    """编译工作流图

    构建完整的LangGraph工作流，包括所有节点、边和条件路由。

    Returns:
        编译后的工作流图
    """
    # 创建状态图
    workflow = StateGraph(AgentState)

    # 添加节点
    workflow.add_node("requirement", requirement_node)
    workflow.add_node("knowledge", knowledge_node)
    workflow.add_node("risk", risk_node)
    workflow.add_node("report", report_node)
    workflow.add_node("review", review_node)
    workflow.add_node("format_response", format_response_node)
    workflow.add_node("error_handler", error_handler_node)

    # 设置入口节点
    workflow.set_entry_point("requirement")

    # 添加条件边：需求分析后根据意图路由
    workflow.add_conditional_edges(
        "requirement",
        route_by_intent,
        {
            "knowledge": "knowledge",
            "error_handler": "error_handler",
        },
    )

    # 添加条件边：知识检索后根据意图路由
    workflow.add_conditional_edges(
        "knowledge",
        route_after_knowledge,
        {
            "risk": "risk",
            "report": "report",
            "format_response": "format_response",
            "error_handler": "error_handler",
        },
    )

    # 风险分析后格式化响应
    workflow.add_conditional_edges(
        "risk",
        route_after_risk,
        {
            "format_response": "format_response",
            "error_handler": "error_handler",
        },
    )

    # 报告生成后进入审核
    workflow.add_conditional_edges(
        "report",
        route_after_report,
        {
            "review": "review",
            "error_handler": "error_handler",
        },
    )

    # 审核后格式化响应
    workflow.add_conditional_edges(
        "review",
        route_after_review,
        {
            "format_response": "format_response",
            "error_handler": "error_handler",
        },
    )

    # 格式化响应后结束
    workflow.add_edge("format_response", END)

    # 错误处理后结束
    workflow.add_edge("error_handler", END)

    # 编译图
    app = workflow.compile()

    logger.info("工作流编译完成")
    return app


# 全局编译的工作流实例
_compiled_workflow: Optional[Any] = None


def get_workflow() -> Any:
    """获取全局工作流实例

    Returns:
        编译后的工作流
    """
    global _compiled_workflow
    if _compiled_workflow is None:
        _compiled_workflow = compile_workflow()
    return _compiled_workflow


async def run_workflow(query: str, session_id: Optional[str] = None) -> AgentState:
    """运行工作流

    便捷函数，接受用户查询并返回最终状态。

    Args:
        query: 用户查询文本
        session_id: 会话ID

    Returns:
        最终的工作流状态
    """
    app = get_workflow()

    # 初始化状态
    initial_state: AgentState = {
        "query": query,
        "session_id": session_id,
        "intent": "",
        "entities": {},
        "routing_decision": None,
        "knowledge_context": [],
        "knowledge_scores": None,
        "project_data": {},
        "risk_analysis": None,
        "report_content": None,
        "needs_review": False,
        "review_status": "none",
        "review_reason": None,
        "final_response": "",
        "agent_trace": [],
        "error": None,
        "error_agent": None,
    }

    try:
        # 运行工作流
        result = await app.ainvoke(initial_state)
        logger.info(
            f"工作流执行完成, 查询: '{query[:30]}...', "
            f"节点数: {len(result.get('agent_trace', []))}"
        )
        return result

    except Exception as e:
        logger.error(f"工作流执行失败: {e}")
        return {
            **initial_state,
            "final_response": f"工作流执行失败: {str(e)}",
            "error": str(e),
        }