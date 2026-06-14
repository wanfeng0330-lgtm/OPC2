# rag/embeddings.py
"""向量嵌入服务

使用OpenAI Embeddings API将文本转换为向量表示，
支持批量嵌入和单条嵌入，用于RAG检索。
"""

import logging
from typing import Optional

from langchain_openai import OpenAIEmbeddings
from langchain_core.documents import Document
from pydantic_settings import BaseSettings

logger = logging.getLogger(__name__)


class EmbeddingConfig(BaseSettings):
    """嵌入服务配置"""
    openai_api_key: str = ""
    openai_api_base: str = "https://api.openai.com/v1"
    embedding_model: str = "text-embedding-3-small"
    embedding_dimension: int = 1536
    batch_size: int = 100  # 批量嵌入的批次大小

    class Config:
        env_file = ".env"
        env_prefix = ""  # 直接使用环境变量名


class EmbeddingService:
    """向量嵌入服务
    
    封装OpenAI Embeddings API，提供文本到向量的转换能力。
    支持单条和批量嵌入，自动处理API限流。
    """

    def __init__(self, config: Optional[EmbeddingConfig] = None):
        """初始化嵌入服务
        
        Args:
            config: 嵌入配置，为None时从环境变量加载
        """
        self.config = config or EmbeddingConfig()
        self._embeddings: Optional[OpenAIEmbeddings] = None

    @property
    def embeddings(self) -> OpenAIEmbeddings:
        """懒加载OpenAI Embeddings实例"""
        if self._embeddings is None:
            self._embeddings = OpenAIEmbeddings(
                api_key=self.config.openai_api_key,
                base_url=self.config.openai_api_base,
                model=self.config.embedding_model,
                dimensions=self.config.embedding_dimension,
            )
            logger.info(f"嵌入服务初始化完成, 模型: {self.config.embedding_model}")
        return self._embeddings

    def embed_query(self, text: str) -> list[float]:
        """嵌入单条查询文本
        
        Args:
            text: 查询文本
            
        Returns:
            向量表示
        """
        try:
            vector = self.embeddings.embed_query(text)
            logger.debug(f"查询嵌入完成, 文本长度: {len(text)}, 向量维度: {len(vector)}")
            return vector
        except Exception as e:
            logger.error(f"查询嵌入失败: {e}")
            raise

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        """批量嵌入文档文本
        
        自动按批次处理，避免API限流。
        
        Args:
            texts: 文档文本列表
            
        Returns:
            向量表示列表
        """
        all_vectors: list[list[float]] = []
        batch_size = self.config.batch_size

        try:
            for i in range(0, len(texts), batch_size):
                batch = texts[i:i + batch_size]
                batch_vectors = self.embeddings.embed_documents(batch)
                all_vectors.extend(batch_vectors)
                logger.debug(
                    f"批量嵌入进度: {min(i + batch_size, len(texts))}/{len(texts)}"
                )

            logger.info(f"批量嵌入完成, 总数: {len(all_vectors)}")
            return all_vectors
        except Exception as e:
            logger.error(f"批量嵌入失败: {e}")
            raise

    def embed_documents_with_metadata(
        self, documents: list[Document]
    ) -> list[Document]:
        """为文档列表添加向量嵌入
        
        将嵌入向量存储在Document的metadata中。
        
        Args:
            documents: LangChain Document列表
            
        Returns:
            添加了embedding字段的Document列表
        """
        texts = [doc.page_content for doc in documents]
        vectors = self.embed_documents(texts)

        for doc, vector in zip(documents, vectors):
            doc.metadata["embedding"] = vector

        return documents

    async def aembed_query(self, text: str) -> list[float]:
        """异步嵌入单条查询文本
        
        Args:
            text: 查询文本
            
        Returns:
            向量表示
        """
        try:
            vector = await self.embeddings.aembed_query(text)
            return vector
        except Exception as e:
            logger.error(f"异步查询嵌入失败: {e}")
            raise

    async def aembed_documents(self, texts: list[str]) -> list[list[float]]:
        """异步批量嵌入文档文本
        
        Args:
            texts: 文档文本列表
            
        Returns:
            向量表示列表
        """
        try:
            vectors = await self.embeddings.aembed_documents(texts)
            logger.info(f"异步批量嵌入完成, 总数: {len(vectors)}")
            return vectors
        except Exception as e:
            logger.error(f"异步批量嵌入失败: {e}")
            raise