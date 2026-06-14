# graph/state.py
"""LangGraph工作流共享状态定义

定义了多智能体系统中各节点间传递的共享状态结构。
"""

from typing import TypedDict, Optional, Annotated
from langchain_core.documents import Document
from operator import add


class EntityInfo(TypedDict):
    """从查询中提取的实体信息"""
    project_name: Optional[str]  # 项目名称
    project_id: Optional[str]  # 项目ID
    date_range: Optional[dict]  # 日期范围 (start, end)
    risk_type: Optional[str]  # 风险类型
    report_type: Optional[str]  # 报告类型 (diagnosis, monthly, retrospective)
    knowledge_type: Optional[str]  # 知识类型 (case, sop, rule, template)
    keywords: Optional[list[str]]  # 关键词列表


class RiskFactor(TypedDict):
    """风险因子贡献"""
    factor_name: str  # 因子名称
    weight: float  # 权重
    score: float  # 得分
    contribution: float  # 贡献度
    description: str  # 描述说明


class RiskAnalysisResult(TypedDict):
    """风险分析结果"""
    risk_level: str  # 风险等级 (low, medium, high, critical)
    total_score: float  # 总分
    factors: list[RiskFactor]  # 各因子贡献
    mitigation_suggestions: list[str]  # 缓解建议
    explanation: str  # 解释说明


class ReportSection(TypedDict):
    """报告章节"""
    title: str  # 章节标题
    content: str  # 章节内容
    needs_review: bool  # 是否需要审核


class ReportContent(TypedDict):
    """报告内容"""
    report_type: str  # 报告类型
    title: str  # 报告标题
    generated_at: str  # 生成时间
    project_info: dict  # 项目信息
    sections: list[ReportSection]  # 章节列表
    summary: str  # 摘要


class AgentTrace(TypedDict):
    """智能体执行轨迹"""
    agent_name: str  # 智能体名称
    timestamp: str  # 时间戳
    input_data: dict  # 输入数据
    output_data: dict  # 输出数据
    duration_ms: float  # 执行耗时(毫秒)


def merge_traces(left: list[dict], right: list[dict]) -> list[dict]:
    """合并执行轨迹，用于Annotated类型"""
    return left + right


class AgentState(TypedDict):
    """多智能体工作流的共享状态
    
    该状态在各个智能体节点之间传递，记录完整的处理流程。
    使用Annotated类型来支持特定字段的合并操作。
    """
    # 输入
    query: str  # 用户原始查询
    session_id: Optional[str]  # 会话ID
    
    # 意图识别结果
    intent: str  # 意图类型: project_query | risk_analysis | report_generation | knowledge_search
    entities: EntityInfo  # 提取的实体信息
    routing_decision: Optional[str]  # 路由决策
    
    # 知识检索结果
    knowledge_context: list[Document]  # RAG检索到的文档
    knowledge_scores: Optional[list[float]]  # 文档相关性得分
    
    # 项目数据
    project_data: dict  # 获取的项目数据
    
    # 风险分析结果
    risk_analysis: Optional[RiskAnalysisResult]  # 风险评估结果
    
    # 报告内容
    report_content: Optional[ReportContent]  # 生成的报告
    
    # 审核状态
    needs_review: bool  # 是否需要人工审核
    review_status: str  # 审核状态: pending | approved | rejected | none
    review_reason: Optional[str]  # 审核原因
    
    # 输出
    final_response: str  # 最终返回给用户的响应
    
    # 执行轨迹 (用于可解释性)
    agent_trace: Annotated[list[AgentTrace], merge_traces]  # 执行轨迹列表
    
    # 错误处理
    error: Optional[str]  # 错误信息
    error_agent: Optional[str]  # 发生错误的智能体名称