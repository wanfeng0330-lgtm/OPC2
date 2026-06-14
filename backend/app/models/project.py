"""项目模型 - 项目、成员、里程碑、文档"""

from datetime import datetime
from typing import Optional, List

from sqlalchemy import (
    Column, String, Boolean, DateTime, ForeignKey, Text, Integer, Float, Date,
)
from sqlalchemy.orm import relationship, Mapped, mapped_column

from app.models import Base


class Project(Base):
    """项目模型"""

    __tablename__ = "projects"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="planning")
    # planning | in_progress | on_hold | completed | cancelled
    priority: Mapped[str] = mapped_column(String(10), default="medium")
    # low | medium | high | critical
    start_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    end_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    progress: Mapped[float] = mapped_column(Float, default=0.0)
    budget: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    spent: Mapped[float] = mapped_column(Float, default=0.0)
    owner_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # 关系
    members: Mapped[List["ProjectMember"]] = relationship(back_populates="project")
    milestones: Mapped[List["ProjectMilestone"]] = relationship(back_populates="project")
    documents: Mapped[List["ProjectDocument"]] = relationship(back_populates="project")
    risks: Mapped[List["RiskAssessment"]] = relationship(back_populates="project")
    reports: Mapped[List["Report"]] = relationship(back_populates="project")


class ProjectMember(Base):
    """项目成员模型"""

    __tablename__ = "project_members"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    project_id: Mapped[str] = mapped_column(String(36), ForeignKey("projects.id"), nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    role: Mapped[str] = mapped_column(String(50), default="member")
    # owner | manager | member | viewer
    joined_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # 关系
    project: Mapped["Project"] = relationship(back_populates="members")
    user: Mapped["User"] = relationship(back_populates="projects")


class ProjectMilestone(Base):
    """项目里程碑模型"""

    __tablename__ = "project_milestones"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    project_id: Mapped[str] = mapped_column(String(36), ForeignKey("projects.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    due_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="pending")
    # pending | in_progress | completed | overdue
    progress: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # 关系
    project: Mapped["Project"] = relationship(back_populates="milestones")


class ProjectDocument(Base):
    """项目文档模型"""

    __tablename__ = "project_documents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    project_id: Mapped[str] = mapped_column(String(36), ForeignKey("projects.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    file_type: Mapped[str] = mapped_column(String(50), nullable=False)
    file_size: Mapped[int] = mapped_column(Integer, default=0)
    file_url: Mapped[str] = mapped_column(String(500), nullable=False)
    uploaded_by: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    version: Mapped[int] = mapped_column(Integer, default=1)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # 关系
    project: Mapped["Project"] = relationship(back_populates="documents")
