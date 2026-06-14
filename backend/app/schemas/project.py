"""项目模式 - 请求/响应模型"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class ProjectBase(BaseModel):
    """项目基础模式"""

    name: str
    description: Optional[str] = None
    priority: str = "medium"
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    budget: Optional[float] = None


class ProjectCreate(ProjectBase):
    """项目创建模式"""

    pass


class ProjectUpdate(BaseModel):
    """项目更新模式"""

    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    progress: Optional[float] = None
    budget: Optional[float] = None
    spent: Optional[float] = None


class ProjectResponse(ProjectBase):
    """项目响应模式"""

    id: str
    status: str = "planning"
    progress: float = 0.0
    spent: float = 0.0
    owner_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ProjectMemberBase(BaseModel):
    """项目成员基础模式"""

    user_id: str
    role: str = "member"


class ProjectMemberCreate(ProjectMemberBase):
    """项目成员创建模式"""

    pass


class ProjectMemberResponse(ProjectMemberBase):
    """项目成员响应模式"""

    id: str
    project_id: str
    joined_at: datetime

    class Config:
        from_attributes = True


class MilestoneBase(BaseModel):
    """里程碑基础模式"""

    name: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None


class MilestoneCreate(MilestoneBase):
    """里程碑创建模式"""

    pass


class MilestoneUpdate(BaseModel):
    """里程碑更新模式"""

    name: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: Optional[str] = None
    progress: Optional[float] = None


class MilestoneResponse(MilestoneBase):
    """里程碑响应模式"""

    id: str
    project_id: str
    status: str = "pending"
    progress: float = 0.0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class DocumentBase(BaseModel):
    """文档基础模式"""

    name: str
    file_type: str
    file_url: str


class DocumentCreate(DocumentBase):
    """文档创建模式"""

    pass


class DocumentResponse(DocumentBase):
    """文档响应模式"""

    id: str
    project_id: str
    file_size: int = 0
    uploaded_by: str
    version: int = 1
    created_at: datetime

    class Config:
        from_attributes = True


class GanttTask(BaseModel):
    """甘特图任务模式"""

    id: str
    name: str
    start_date: datetime
    end_date: datetime
    progress: float = 0.0
    dependencies: List[str] = []
    milestone: bool = False


class GanttResponse(BaseModel):
    """甘特图响应模式"""

    tasks: List[GanttTask]