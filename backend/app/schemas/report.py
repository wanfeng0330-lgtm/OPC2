"""报告模式 - 请求/响应模型"""

from datetime import datetime
from typing import List, Optional, Any

from pydantic import BaseModel


class ReportBase(BaseModel):
    """报告基础模式"""

    title: str
    report_type: str
    # progress | risk | financial | milestone | comprehensive


class ReportCreate(ReportBase):
    """报告创建模式"""

    project_id: str
    content: Optional[str] = None


class ReportUpdate(BaseModel):
    """报告更新模式"""

    title: Optional[str] = None
    content: Optional[str] = None
    status: Optional[str] = None


class ReportResponse(ReportBase):
    """报告响应模式"""

    id: str
    project_id: str
    status: str = "draft"
    content: Optional[str] = None
    summary: Optional[str] = None
    generated_by: str
    generated_at: datetime
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ReportGenerateRequest(BaseModel):
    """报告生成请求模式"""

    project_id: str
    report_type: str
    options: Optional[dict] = None


class ReportExportRequest(BaseModel):
    """报告导出请求模式"""

    format: str = "pdf"
    # pdf | docx | xlsx | html