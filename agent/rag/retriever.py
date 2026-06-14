# rag/retriever.py
"""RAG知识检索器

基于pgvector实现向量相似度搜索，支持混合检索
（关键词+语义）和结果重排序。
"""

import logging
from typing import Optional

import psycopg2
from psycopg2.extras import RealDictCursor
from langchain_core.documents import Document
from pydantic_settings import BaseSettings

from .embeddings import EmbeddingService

logger = logging.getLogger(__name__)


class RetrieverConfig(BaseSettings):
    """检索器配置"""
    database_url: str = "postgresql://postgres:password@localhost:5432/opc"
    retrieval_top_k: int = 5
    similarity_threshold: float = 0.7  # 相似度阈值
    rerank_top_n: int = 3  # 重排序后保留数量
    hybrid_search_weight: float = 0.7  # 语义搜索权重(1-weight为关键词权重)

    class Config:
        env_file = ".env"


class KnowledgeRetriever:
    """知识检索器
    
    基于pgvector实现向量相似度搜索，支持：
    1. 纯语义搜索：基于向量余弦相似度
    2. 关键词搜索：基于PostgreSQL全文搜索
    3. 混合搜索：结合语义和关键词搜索
    4. 结果重排序：基于相关性得分重新排序
    """

    def __init__(
        self,
        embedding_service: Optional[EmbeddingService] = None,
        config: Optional[RetrieverConfig] = None,
    ):
        """初始化检索器
        
        Args:
            embedding_service: 嵌入服务实例
            config: 检索器配置
        """
        self.config = config or RetrieverConfig()
        self.embedding_service = embedding_service or EmbeddingService()
        self._conn = None

    def _get_connection(self):
        """获取数据库连接"""
        if self._conn is None or self._conn.closed:
            self._conn = psycopg2.connect(self.config.database_url)
            logger.debug("数据库连接已建立")
        return self._conn

    def close(self) -> None:
        """关闭数据库连接"""
        if self._conn and not self._conn.closed:
            self._conn.close()
            logger.debug("数据库连接已关闭")

    def similarity_search(
        self,
        query: str,
        top_k: Optional[int] = None,
        knowledge_type: Optional[str] = None,
    ) -> list[tuple[Document, float]]:
        """语义相似度搜索
        
        使用pgvector进行余弦相似度搜索。
        
        Args:
            query: 查询文本
            top_k: 返回结果数量
            knowledge_type: 知识类型过滤 (case/sop/rule/template)
            
        Returns:
            (Document, score) 元组列表，按相似度降序排列
        """
        top_k = top_k or self.config.retrieval_top_k

        try:
            query_vector = self.embedding_service.embed_query(query)
            conn = self._get_connection()

            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                # 构建SQL查询
                sql = """
                    SELECT 
                        id, content, metadata, knowledge_type, source,
                        1 - (embedding <=> %s::vector) AS similarity
                    FROM knowledge_embeddings
                    WHERE 1 - (embedding <=> %s::vector) > %s
                """
                params: list = [str(query_vector), str(query_vector), self.config.similarity_threshold]

                # 添加知识类型过滤
                if knowledge_type:
                    sql += " AND knowledge_type = %s"
                    params.append(knowledge_type)

                sql += " ORDER BY similarity DESC LIMIT %s"
                params.append(top_k)

                cur.execute(sql, params)
                results = cur.fetchall()

            documents_with_scores: list[tuple[Document, float]] = []
            for row in results:
                doc = Document(
                    page_content=row["content"],
                    metadata={
                        **(row["metadata"] or {}),
                        "source": row["source"],
                        "knowledge_type": row["knowledge_type"],
                        "doc_id": str(row["id"]),
                    },
                )
                documents_with_scores.append((doc, float(row["similarity"])))

            logger.info(
                f"语义搜索完成, 查询: '{query[:30]}...', "
                f"结果数: {len(documents_with_scores)}"
            )
            return documents_with_scores

        except Exception as e:
            logger.error(f"语义搜索失败: {e}")
            raise

    def keyword_search(
        self,
        query: str,
        top_k: Optional[int] = None,
        knowledge_type: Optional[str] = None,
    ) -> list[tuple[Document, float]]:
        """关键词搜索
        
        使用PostgreSQL全文搜索(tsvector/tsquery)进行关键词匹配。
        
        Args:
            query: 查询文本
            top_k: 返回结果数量
            knowledge_type: 知识类型过滤
            
        Returns:
            (Document, score) 元组列表
        """
        top_k = top_k or self.config.retrieval_top_k

        try:
            conn = self._get_connection()

            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                sql = """
                    SELECT 
                        id, content, metadata, knowledge_type, source,
                        ts_rank(to_tsvector('simple', content), 
                                plainto_tsquery('simple', %s)) AS rank
                    FROM knowledge_embeddings
                    WHERE to_tsvector('simple', content) @@ plainto_tsquery('simple', %s)
                """
                params: list = [query, query]

                if knowledge_type:
                    sql += " AND knowledge_type = %s"
                    params.append(knowledge_type)

                sql += " ORDER BY rank DESC LIMIT %s"
                params.append(top_k)

                cur.execute(sql, params)
                results = cur.fetchall()

            documents_with_scores: list[tuple[Document, float]] = []
            for row in results:
                doc = Document(
                    page_content=row["content"],
                    metadata={
                        **(row["metadata"] or {}),
                        "source": row["source"],
                        "knowledge_type": row["knowledge_type"],
                        "doc_id": str(row["id"]),
                    },
                )
                documents_with_scores.append((doc, float(row["rank"])))

            logger.info(
                f"关键词搜索完成, 查询: '{query[:30]}...', "
                f"结果数: {len(documents_with_scores)}"
            )
            return documents_with_scores

        except Exception as e:
            logger.error(f"关键词搜索失败: {e}")
            raise

    def hybrid_search(
        self,
        query: str,
        top_k: Optional[int] = None,
        knowledge_type: Optional[str] = None,
    ) -> list[tuple[Document, float]]:
        """混合搜索
        
        结合语义搜索和关键词搜索的结果，使用加权融合策略。
        
        Args:
            query: 查询文本
            top_k: 返回结果数量
            knowledge_type: 知识类型过滤
            
        Returns:
            (Document, score) 元组列表，按融合得分降序排列
        """
        top_k = top_k or self.config.retrieval_top_k
        semantic_weight = self.config.hybrid_search_weight
        keyword_weight = 1 - semantic_weight

        try:
            # 并行执行两种搜索
            semantic_results = self.similarity_search(query, top_k * 2, knowledge_type)
            keyword_results = self.keyword_search(query, top_k * 2, knowledge_type)

            # 归一化得分
            semantic_scores = self._normalize_scores(
                {doc.metadata["doc_id"]: score for doc, score in semantic_results}
            )
            keyword_scores = self._normalize_scores(
                {doc.metadata["doc_id"]: score for doc, score in keyword_results}
            )

            # 合并文档
            all_docs: dict[str, Document] = {}
            for doc, _ in semantic_results + keyword_results:
                doc_id = doc.metadata["doc_id"]
                if doc_id not in all_docs:
                    all_docs[doc_id] = doc

            # 计算融合得分
            fused_results: list[tuple[Document, float]] = []
            for doc_id, doc in all_docs.items():
                s_score = semantic_scores.get(doc_id, 0.0)
                k_score = keyword_scores.get(doc_id, 0.0)
                fused_score = semantic_weight * s_score + keyword_weight * k_score
                fused_results.append((doc, fused_score))

            # 按融合得分排序
            fused_results.sort(key=lambda x: x[1], reverse=True)
            result = fused_results[:top_k]

            logger.info(
                f"混合搜索完成, 查询: '{query[:30]}...', "
                f"结果数: {len(result)}"
            )
            return result

        except Exception as e:
            logger.error(f"混合搜索失败: {e}")
            raise

    def rerank(
        self,
        query: str,
        results: list[tuple[Document, float]],
        top_n: Optional[int] = None,
    ) -> list[tuple[Document, float]]:
        """结果重排序
        
        基于查询与文档的相关性对搜索结果进行重排序。
        使用简单的交叉编码策略：计算查询与文档内容的语义相似度。
        
        Args:
            query: 原始查询
            results: 搜索结果列表
            top_n: 重排序后保留数量
            
        Returns:
            重排序后的结果列表
        """
        top_n = top_n or self.config.rerank_top_n

        if not results:
            return []

        try:
            # 使用嵌入相似度作为重排序依据
            query_vector = self.embedding_service.embed_query(query)

            reranked: list[tuple[Document, float]] = []
            for doc, original_score in results:
                doc_vector = self.embedding_service.embed_query(
                    doc.page_content[:200]  # 取前200字符计算
                )
                # 计算余弦相似度
                similarity = self._cosine_similarity(query_vector, doc_vector)
                # 综合原始得分和重排序得分
                final_score = 0.4 * original_score + 0.6 * similarity
                reranked.append((doc, final_score))

            reranked.sort(key=lambda x: x[1], reverse=True)
            result = reranked[:top_n]

            logger.info(f"重排序完成, 输入: {len(results)}, 输出: {len(result)}")
            return result

        except Exception as e:
            logger.error(f"重排序失败: {e}")
            # 降级返回原始结果
            return results[:top_n]

    @staticmethod
    def _normalize_scores(scores: dict[str, float]) -> dict[str, float]:
        """归一化得分到[0, 1]区间"""
        if not scores:
            return scores

        min_score = min(scores.values())
        max_score = max(scores.values())
        score_range = max_score - min_score

        if score_range == 0:
            return {k: 1.0 for k in scores}

        return {
            k: (v - min_score) / score_range
            for k, v in scores.items()
        }

    @staticmethod
    def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
        """计算两个向量的余弦相似度"""
        dot_product = sum(a * b for a, b in zip(vec_a, vec_b))
        norm_a = sum(a * a for a in vec_a) ** 0.5
        norm_b = sum(b * b for b in vec_b) ** 0.5

        if norm_a == 0 or norm_b == 0:
            return 0.0

        return dot_product / (norm_a * norm_b)