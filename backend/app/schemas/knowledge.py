"""知识库模式 - 请求/响应模型"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class KnowledgeItemBase(BaseModel):
    """知识条目基础模式"""

    title: str
    content: str
    category: str = "general"
    source: Optional[str] = None
    tags: Optional[str] = None


class KnowledgeItemCreate(KnowledgeItemBase):
    """知识条目创建模式"""

    project_id: Optional[str] = None


class KnowledgeItemUpdate(BaseModel):
    """知识条目更新模式"""

    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    source: Optional[str] = None
    tags: Optional[str] = None


class KnowledgeItemResponse(KnowledgeItemBase):
    """知识条目响应模式"""

    id: str
    project_id: Optional[str] = None
    created_by: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class KnowledgeSearchRequest(BaseModel):
    """知识语义搜索请求模式"""

    query: str
    top_k: int = 5
    category: Optional[str] = None
    project_id: Optional[str] = None


class KnowledgeSearchResult(BaseModel):
    """知识语义搜索结果模式"""

    item: KnowledgeItemResponse
    similarity: float


class KnowledgeSearchResponse(BaseModel):
    """知识语义搜索响应模式"""

    results: List[KnowledgeSearchResult]
    total: int