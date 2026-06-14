# rag/chunking.py
"""文档分块策略

提供多种文档分块方法，用于将长文档切分为适合
向量嵌入和检索的小块。
"""

import logging
import re
from typing import Optional

from langchain_core.documents import Document
from langchain.text_splitter import (
    RecursiveCharacterTextSplitter,
    TextSplitter,
)

logger = logging.getLogger(__name__)


class ChunkingConfig:
    """分块配置"""

    def __init__(
        self,
        chunk_size: int = 500,
        chunk_overlap: int = 50,
        separators: Optional[list[str]] = None,
    ):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.separators = separators or ["\n\n", "\n", "。", "；", "，", " "]


class DocumentChunker:
    """文档分块器
    
    支持多种分块策略：
    1. 按段落分块：以段落为基本单位
    2. 按章节分块：识别章节标题进行分块
    3. 递归分块：使用LangChain的RecursiveCharacterTextSplitter
    4. 自定义分块：根据特定规则分块
    """

    def __init__(self, config: Optional[ChunkingConfig] = None):
        """初始化分块器
        
        Args:
            config: 分块配置
        """
        self.config = config or ChunkingConfig()

    def chunk_by_paragraph(
        self,
        documents: list[Document],
        chunk_size: Optional[int] = None,
        chunk_overlap: Optional[int] = None,
    ) -> list[Document]:
        """按段落分块
        
        以双换行符(\n\n)为段落分隔符，将段落合并到
        不超过chunk_size的块中。
        
        Args:
            documents: 原始文档列表
            chunk_size: 块大小
            chunk_overlap: 重叠大小
            
        Returns:
            分块后的文档列表
        """
        chunk_size = chunk_size or self.config.chunk_size
        chunk_overlap = chunk_overlap or self.config.chunk_overlap

        chunks: list[Document] = []

        for doc in documents:
            paragraphs = doc.page_content.split("\n\n")
            current_chunk = ""
            chunk_index = 0

            for para in paragraphs:
                para = para.strip()
                if not para:
                    continue

                # 如果当前块加上新段落不超过限制，则合并
                if len(current_chunk) + len(para) + 2 <= chunk_size:
                    current_chunk = f"{current_chunk}\n\n{para}" if current_chunk else para
                else:
                    # 保存当前块
                    if current_chunk:
                        chunks.append(self._create_chunk(
                            content=current_chunk,
                            source_doc=doc,
                            chunk_index=chunk_index,
                        ))
                        chunk_index += 1

                    # 处理超长段落
                    if len(para) > chunk_size:
                        sub_chunks = self._split_long_text(
                            para, chunk_size, chunk_overlap
                        )
                        for sub in sub_chunks:
                            chunks.append(self._create_chunk(
                                content=sub,
                                source_doc=doc,
                                chunk_index=chunk_index,
                            ))
                            chunk_index += 1
                        current_chunk = sub_chunks[-1][-chunk_overlap:] if chunk_overlap > 0 else ""
                    else:
                        current_chunk = para

            # 保存最后一块
            if current_chunk:
                chunks.append(self._create_chunk(
                    content=current_chunk,
                    source_doc=doc,
                    chunk_index=chunk_index,
                ))

        logger.info(f"段落分块完成, 输入文档: {len(documents)}, 输出块数: {len(chunks)}")
        return chunks

    def chunk_by_section(
        self,
        documents: list[Document],
        section_pattern: str = r"^#{1,4}\s+.+$|^第[一二三四五六七八九十\d]+[章节]\s+.+$",
    ) -> list[Document]:
        """按章节分块
        
        识别Markdown标题或中文章节标题，按章节切分文档。
        每个章节作为一个独立的块。
        
        Args:
            documents: 原始文档列表
            section_pattern: 章节标题的正则表达式
            
        Returns:
            分块后的文档列表
        """
        chunks: list[Document] = []
        section_regex = re.compile(section_pattern, re.MULTILINE)

        for doc in documents:
            content = doc.page_content
            sections = section_regex.split(content)

            # 提取章节标题
            titles = section_regex.findall(content)

            for i, section in enumerate(sections):
                section = section.strip()
                if not section:
                    continue

                title = titles[i - 1] if i > 0 and i - 1 < len(titles) else "前言"
                chunk_content = f"{title}\n{section}" if i > 0 else section

                # 如果章节过长，进一步切分
                if len(chunk_content) > self.config.chunk_size:
                    sub_chunks = self._split_long_text(
                        chunk_content,
                        self.config.chunk_size,
                        self.config.chunk_overlap,
                    )
                    for j, sub in enumerate(sub_chunks):
                        chunks.append(self._create_chunk(
                            content=sub,
                            source_doc=doc,
                            chunk_index=len(chunks),
                            section_title=title,
                            sub_index=j,
                        ))
                else:
                    chunks.append(self._create_chunk(
                        content=chunk_content,
                        source_doc=doc,
                        chunk_index=len(chunks),
                        section_title=title,
                    ))

        logger.info(f"章节分块完成, 输入文档: {len(documents)}, 输出块数: {len(chunks)}")
        return chunks

    def chunk_recursive(
        self,
        documents: list[Document],
        chunk_size: Optional[int] = None,
        chunk_overlap: Optional[int] = None,
    ) -> list[Document]:
        """递归分块
        
        使用LangChain的RecursiveCharacterTextSplitter，
        按分隔符优先级递归切分。
        
        Args:
            documents: 原始文档列表
            chunk_size: 块大小
            chunk_overlap: 重叠大小
            
        Returns:
            分块后的文档列表
        """
        chunk_size = chunk_size or self.config.chunk_size
        chunk_overlap = chunk_overlap or self.config.chunk_overlap

        splitter: TextSplitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            separators=self.config.separators,
            length_function=len,
        )

        chunks = splitter.split_documents(documents)

        # 为每个块添加分块索引
        for i, chunk in enumerate(chunks):
            chunk.metadata["chunk_index"] = i
            chunk.metadata["chunk_size"] = len(chunk.page_content)

        logger.info(f"递归分块完成, 输入文档: {len(documents)}, 输出块数: {len(chunks)}")
        return chunks

    def chunk_with_overlap(
        self,
        text: str,
        chunk_size: Optional[int] = None,
        chunk_overlap: Optional[int] = None,
        metadata: Optional[dict] = None,
    ) -> list[Document]:
        """带重叠的滑动窗口分块
        
        使用固定大小的滑动窗口切分文本，
        相邻块之间有重叠区域以保持上下文连贯。
        
        Args:
            text: 待分块文本
            chunk_size: 块大小
            chunk_overlap: 重叠大小
            metadata: 附加元数据
            
        Returns:
            分块后的文档列表
        """
        chunk_size = chunk_size or self.config.chunk_size
        chunk_overlap = chunk_overlap or self.config.chunk_overlap
        metadata = metadata or {}

        if len(text) <= chunk_size:
            return [Document(page_content=text, metadata=metadata)]

        chunks: list[Document] = []
        start = 0
        step = chunk_size - chunk_overlap

        while start < len(text):
            end = start + chunk_size
            chunk_text = text[start:end]

            chunks.append(Document(
                page_content=chunk_text,
                metadata={
                    **metadata,
                    "chunk_index": len(chunks),
                    "chunk_start": start,
                    "chunk_end": min(end, len(text)),
                    "chunk_size": len(chunk_text),
                },
            ))

            start += step

        logger.info(f"滑动窗口分块完成, 文本长度: {len(text)}, 块数: {len(chunks)}")
        return chunks

    @staticmethod
    def _create_chunk(
        content: str,
        source_doc: Document,
        chunk_index: int,
        section_title: Optional[str] = None,
        sub_index: Optional[int] = None,
    ) -> Document:
        """创建分块Document对象
        
        Args:
            content: 块内容
            source_doc: 源文档
            chunk_index: 块索引
            section_title: 章节标题
            sub_index: 子块索引
            
        Returns:
            分块Document
        """
        metadata = {
            **source_doc.metadata,
            "chunk_index": chunk_index,
            "chunk_size": len(content),
        }
        if section_title:
            metadata["section_title"] = section_title
        if sub_index is not None:
            metadata["sub_index"] = sub_index

        return Document(page_content=content, metadata=metadata)

    @staticmethod
    def _split_long_text(
        text: str,
        chunk_size: int,
        chunk_overlap: int,
    ) -> list[str]:
        """切分超长文本
        
        Args:
            text: 待切分文本
            chunk_size: 块大小
            chunk_overlap: 重叠大小
            
        Returns:
            文本块列表
        """
        if len(text) <= chunk_size:
            return [text]

        chunks: list[str] = []
        start = 0
        step = chunk_size - chunk_overlap

        while start < len(text):
            end = start + chunk_size
            chunks.append(text[start:end])
            start += step

        return chunks