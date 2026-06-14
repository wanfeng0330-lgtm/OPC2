"""审核模式 - 请求/响应模型"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class ReviewAction(BaseModel):
    """审核操作模式"""

    action: str
    # approved | rejected | changes_requested
    comment: Optional[str] = None


class ReviewRecordResponse(BaseModel):
    """审核记录响应模式"""

    id: str
    report_id: str
    reviewer_id: str
    action: str
    comment: Optional[str] = None
    reviewed_at: datetime

    class Config:
        from_attributes = True


class ReviewListItem(BaseModel):
    """审核列表项模式"""

    id: str
    report_id: str
    report_title: str
    report_type: str
    submitted_by: str
    submitted_at: datetime
    status: str


class ReviewListResponse(BaseModel):
    """审核列表响应模式"""

    items: List[ReviewListItem]
    total: int
    page: int = 1
    page_size: int = 20