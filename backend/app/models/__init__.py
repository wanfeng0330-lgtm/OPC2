"""数据模型包 - 初始化 SQLAlchemy Base 并导入所有模型"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """SQLAlchemy 声明式基类"""
    pass


# 导入所有模型，确保 Alembic 能检测到
from app.models.user import User, Role, Permission  # noqa: E402, F401
from app.models.project import (  # noqa: E402, F401
    Project, ProjectMember, ProjectMilestone, ProjectDocument,
)
from app.models.knowledge import KnowledgeItem  # noqa: E402, F401
from app.models.risk import RiskAssessment  # noqa: E402, F401
from app.models.report import Report, ReviewRecord  # noqa: E402, F401
from app.models.audit import AuditLog, Conversation, Message  # noqa: E402, F401
