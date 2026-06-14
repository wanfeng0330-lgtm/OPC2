"""风险评估模型 - 风险评估记录"""

from datetime import datetime
from typing import Optional

from sqlalchemy import Column, String, DateTime, ForeignKey, Text, Float, Integer
from sqlalchemy.orm import relationship, Mapped, mapped_column

from app.models import Base


class RiskAssessment(Base):
    """风险评估模型

    风险评分公式: Risk Score = Probability × Impact × (1 + Urgency Factor)
    - Probability: 概率 (0.1 ~ 1.0)
    - Impact: 影响程度 (1 ~ 10)
    - Urgency Factor: 紧迫因子 (0 ~ 0.5)
    """

    __tablename__ = "risk_assessments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    project_id: Mapped[str] = mapped_column(String(36), ForeignKey("projects.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(String(50), default="operational")
    # technical | operational | financial | compliance | external
    probability: Mapped[float] = mapped_column(Float, nullable=False)
    # 概率 0.1 ~ 1.0
    impact: Mapped[float] = mapped_column(Float, nullable=False)
    # 影响程度 1 ~ 10
    urgency_factor: Mapped[float] = mapped_column(Float, default=0.0)
    # 紧迫因子 0 ~ 0.5
    risk_score: Mapped[float] = mapped_column(Float, nullable=False)
    # 风险评分 = Probability × Impact × (1 + Urgency Factor)
    risk_level: Mapped[str] = mapped_column(String(20), default="medium")
    # low | medium | high | critical
    status: Mapped[str] = mapped_column(String(20), default="identified")
    # identified | analyzing | mitigating | resolved | accepted
    mitigation_plan: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    owner_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    identified_date: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    resolved_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # 关系
    project: Mapped["Project"] = relationship(back_populates="risks")
