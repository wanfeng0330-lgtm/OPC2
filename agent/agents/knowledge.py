# agents/knowledge.py
"""知识检索智能体

负责从知识库中检索相关文档，使用RAG技术提供
带引用的知识支持。
"""

import logging
import time
from typing import Optional

from langchain_core.documents import Document
from pydantic_settings import BaseSettings

from graph.state import AgentState, AgentTrace
from rag.retriever import KnowledgeRetriever

logger = logging.getLogger(__name__)


class KnowledgeAgentConfig(BaseSettings):
    """知识检索智能体配置"""

    retrieval_top_k: int = 5
    use_rerank: bool = True
    rerank_top_n: int = 3
    search_mode: str = "hybrid"  # semantic/keyword/hybrid

    class Config:
        env_file = ".env"


class KnowledgeAgent:
    """知识检索智能体

    使用向量相似度搜索从知识库检索相关文档，
    支持混合搜索和结果重排序。
    """

    def __init__(self, config: Optional[KnowledgeAgentConfig] = None):
        """初始化知识检索智能体

        Args:
            config: 智能体配置
        """
        self.config = config or KnowledgeAgentConfig()
        self._retriever: Optional[KnowledgeRetriever] = None

    @property
    def retriever(self) -> KnowledgeRetriever:
        """懒加载检索器实例"""
        if self._retriever is None:
            self._retriever = KnowledgeRetriever()
            logger.info("知识检索智能体初始化完成")
        return self._retriever

    async def __call__(self, state: AgentState) -> AgentState:
        """执行知识检索

        Args:
            state: 当前工作流状态

        Returns:
            更新后的状态，包含knowledge_context和knowledge_scores
        """
        start_time = time.time()
        query = state["query"]
        intent = state.get("intent", "")
        entities = state.get("entities", {})

        try:
            # 确定知识类型过滤
            knowledge_type = entities.get("knowledge_type")

            # 执行检索
            results = self._search(
                query=query,
                knowledge_type=knowledge_type,
            )

            # 可选：重排序
            if self.config.use_rerank and len(results) > self.config.rerank_top_n:
                results = self.retriever.rerank(
                    query=query,
                    results=results,
                    top_n=self.config.rerank_top_n,
                )

            # 分离文档和得分
            documents: list[Document] = []
            scores: list[float] = []
            for doc, score in results:
                documents.append(doc)
                scores.append(score)

            # 更新状态
            new_state: AgentState = {
                **state,
                "knowledge_context": documents,
                "knowledge_scores": scores,
            }

            # 记录执行轨迹
            duration_ms = (time.time() - start_time) * 1000
            trace: AgentTrace = {
                "agent_name": "knowledge",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "input_data": {
                    "query": query,
                    "intent": intent,
                    "knowledge_type": knowledge_type,
                },
                "output_data": {
                    "doc_count": len(documents),
                    "avg_score": sum(scores) / len(scores) if scores else 0,
                    "top_score": scores[0] if scores else 0,
                },
                "duration_ms": duration_ms,
            }
            new_state["agent_trace"] = new_state.get("agent_trace", []) + [trace]

            logger.info(
                f"知识检索完成, 文档数: {len(documents)}, "
                f"最高得分: {scores[0] if scores else 0:.4f}, 耗时: {duration_ms:.2f}ms"
            )

            return new_state

        except Exception as e:
            logger.error(f"知识检索失败: {e}")
            error_state: AgentState = {
                **state,
                "knowledge_context": [],
                "knowledge_scores": [],
                "error": f"知识检索失败: {str(e)}",
                "error_agent": "knowledge",
            }
            return error_state

    def _search(
        self,
        query: str,
        knowledge_type: Optional[str] = None,
    ) -> list[tuple[Document, float]]:
        """根据配置选择搜索模式

        Args:
            query: 查询文本
            knowledge_type: 知识类型过滤

        Returns:
            检索结果列表
        """
        if self.config.search_mode == "semantic":
            return self.retriever.similarity_search(
                query=query,
                top_k=self.config.retrieval_top_k,
                knowledge_type=knowledge_type,
            )
        elif self.config.search_mode == "keyword":
            return self.retriever.keyword_search(
                query=query,
                top_k=self.config.retrieval_top_k,
                knowledge_type=knowledge_type,
            )
        else:
            return self.retriever.hybrid_search(
                query=query,
                top_k=self.config.retrieval_top_k,
                knowledge_type=knowledge_type,
            )

    def search_for_context(
        self,
        query: str,
        knowledge_type: Optional[str] = None,
    ) -> str:
        """检索知识并格式化为上下文字符串

        Args:
            query: 查询文本
            knowledge_type: 知识类型过滤

        Returns:
            格式化的知识上下文字符串
        """
        results = self._search(query, knowledge_type)

        context_parts: list[str] = []
        for i, (doc, score) in enumerate(results, 1):
            source = doc.metadata.get("source", "未知来源")
            k_type = doc.metadata.get("knowledge_type", "未知类型")
            context_parts.append(
                f"[{i}] 来源: {source} (类型: {k_type}, 相关度: {score:.2f})\n"
                f"{doc.page_content}\n"
            )

        return "\n".join(context_parts)


def knowledge_node(state: AgentState) -> AgentState:
    """知识检索节点函数（同步包装器）

    用于LangGraph工作流中的节点定义。

    Args:
        state: 当前工作流状态

    Returns:
        更新后的状态
    """
    import asyncio

    agent = KnowledgeAgent()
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