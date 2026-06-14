"""风险模式 - 请求/响应模型"""

from datetime import datetime
from typing import List, Optional, Dict

from pydantic import BaseModel


class RiskAssessmentBase(BaseModel):
    """风险评估基础模式"""

    title: str
    description: Optional[str] = None
    category: str = "operational"
    probability: float
    impact: float
    urgency_factor: float = 0.0
    mitigation_plan: Optional[str] = None


class RiskAssessmentCreate(RiskAssessmentBase):
    """风险评估创建模式"""

    project_id: str


class RiskAssessmentUpdate(BaseModel):
    """风险评估更新模式"""

    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    probability: Optional[float] = None
    impact: Optional[float] = None
    urgency_factor: Optional[float] = None
    status: Optional[str] = None
    mitigation_plan: Optional[str] = None
    resolved_date: Optional[datetime] = None


class RiskAssessmentResponse(RiskAssessmentBase):
    """风险评估响应模式"""

    id: str
    project_id: str
    risk_score: float
    risk_level: str
    status: str = "identified"
    owner_id: str
    identified_date: datetime
    resolved_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class RiskHeatmapData(BaseModel):
    """风险热力图数据模式"""

    category: str
    probability: float
    impact: float
    risk_score: float
    count: int


class RiskHeatmapResponse(BaseModel):
    """风险热力图响应模式"""

    data: List[RiskHeatmapData]
    categories: List[str]


class RiskTrendData(BaseModel):
    """风险趋势数据模式"""

    date: str
    low: int
    medium: int
    high: int
    critical: int


class RiskTrendResponse(BaseModel):
    """风险趋势响应模式"""

    trends: List[RiskTrendData]
    period: str = "30d"