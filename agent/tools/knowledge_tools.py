# tools/knowledge_tools.py
"""知识检索工具

提供知识库搜索、按类型获取知识等工具，
供知识检索智能体调用。
"""

import logging
from typing import Optional

from langchain_core.tools import tool
from rag.retriever import KnowledgeRetriever

logger = logging.getLogger(__name__)

# 全局检索器实例（延迟初始化）
_retriever: Optional[KnowledgeRetriever] = None


def _get_retriever() -> KnowledgeRetriever:
    """获取全局检索器实例"""
    global _retriever
    if _retriever is None:
        _retriever = KnowledgeRetriever()
    return _retriever


@tool
def search_knowledge(
    query: str,
    top_k: int = 5,
    knowledge_type: Optional[str] = None,
    search_mode: str = "hybrid",
) -> dict:
    """搜索知识库

    在知识库中搜索与查询相关的文档，支持多种搜索模式。
    返回带有来源引用的检索结果。

    Args:
        query: 搜索查询文本
        top_k: 返回结果数量，默认5
        knowledge_type: 知识类型过滤 
            (case-案例/sop-标准操作规程/rule-规则制度/template-模板)
        search_mode: 搜索模式 
            (semantic-语义搜索/keyword-关键词搜索/hybrid-混合搜索)

    Returns:
        搜索结果，包含documents列表和total数量
    """
    try:
        retriever = _get_retriever()

        # 根据搜索模式选择检索方法
        if search_mode == "semantic":
            results = retriever.similarity_search(query, top_k, knowledge_type)
        elif search_mode == "keyword":
            results = retriever.keyword_search(query, top_k, knowledge_type)
        else:
            results = retriever.hybrid_search(query, top_k, knowledge_type)

        # 格式化结果
        documents = []
        for doc, score in results:
            documents.append({
                "content": doc.page_content,
                "source": doc.metadata.get("source", "unknown"),
                "knowledge_type": doc.metadata.get("knowledge_type", "unknown"),
                "doc_id": doc.metadata.get("doc_id", ""),
                "score": round(score, 4),
            })

        logger.info(
            f"知识搜索完成, 查询: '{query[:30]}...', "
            f"模式: {search_mode}, 结果数: {len(documents)}"
        )
        return {
            "documents": documents,
            "total": len(documents),
            "query": query,
            "search_mode": search_mode,
        }

    except Exception as e:
        logger.error(f"知识搜索失败: {e}")
        return {"error": f"知识搜索失败: {str(e)}"}


@tool
def get_knowledge_by_type(
    knowledge_type: str,
    top_k: int = 10,
) -> dict:
    """按类型获取知识文档

    获取指定类型的知识文档列表，不进行语义搜索，
    直接按类型查询。

    Args:
        knowledge_type: 知识类型
            (case-案例/sop-标准操作规程/rule-规则制度/template-模板)
        top_k: 返回数量，默认10

    Returns:
        指定类型的知识文档列表
    """
    try:
        retriever = _get_retriever()

        # 使用空查询获取指定类型的文档
        results = retriever.similarity_search(
            query="", top_k=top_k, knowledge_type=knowledge_type
        )

        documents = []
        for doc, score in results:
            documents.append({
                "content": doc.page_content,
                "source": doc.metadata.get("source", "unknown"),
                "knowledge_type": doc.metadata.get("knowledge_type", knowledge_type),
                "doc_id": doc.metadata.get("doc_id", ""),
                "score": round(score, 4),
            })

        logger.info(
            f"按类型获取知识完成, 类型: {knowledge_type}, 结果数: {len(documents)}"
        )
        return {
            "documents": documents,
            "total": len(documents),
            "knowledge_type": knowledge_type,
        }

    except Exception as e:
        logger.error(f"按类型获取知识失败: {e}")
        return {"error": f"按类型获取知识失败: {str(e)}"}