"""项目路由 - 项目CRUD、里程碑、文档、甘特图"""

from datetime import datetime
from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status, Query

from app.schemas.project import (
    ProjectCreate, ProjectUpdate, ProjectResponse,
    ProjectMemberCreate, ProjectMemberResponse,
    MilestoneCreate, MilestoneUpdate, MilestoneResponse,
    DocumentCreate, DocumentResponse,
    GanttResponse, GanttTask,
)
from app.core.deps import get_current_user

router = APIRouter(prefix="/projects", tags=["项目管理"])


@router.get("", response_model=List[ProjectResponse], summary="获取项目列表")
async def list_projects(
    status: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
):
    """获取项目列表，支持按状态筛选

    Args:
        status: 项目状态筛选条件

    Returns:
        项目列表
    """
    # TODO: 实际实现需要查询数据库
    # 模拟数据
    return [
        ProjectResponse(
            id="proj-001",
            name="智慧城市数据平台",
            description="基于AI的城市数据采集与分析平台",
            status="in_progress",
            priority="high",
            start_date=datetime(2024, 1, 15),
            end_date=datetime(2024, 12, 31),
            progress=0.65,
            budget=500000.0,
            spent=320000.0,
            owner_id="user-001",
            created_at=datetime(2024, 1, 10),
            updated_at=datetime.utcnow(),
        )
    ]


@router.post("", response_model=ProjectResponse, summary="创建项目")
async def create_project(
    project: ProjectCreate,
    current_user: dict = Depends(get_current_user),
):
    """创建新项目

    Args:
        project: 项目创建信息

    Returns:
        创建的项目信息
    """
    # TODO: 实际实现需要写入数据库
    return ProjectResponse(
        id=str(uuid.uuid4()),
        name=project.name,
        description=project.description,
        status="planning",
        priority=project.priority,
        start_date=project.start_date,
        end_date=project.end_date,
        progress=0.0,
        budget=project.budget,
        spent=0.0,
        owner_id=current_user["id"],
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )


@router.get("/{project_id}", response_model=ProjectResponse, summary="获取项目详情")
async def get_project(
    project_id: str,
    current_user: dict = Depends(get_current_user),
):
    """获取指定项目详情

    Args:
        project_id: 项目ID

    Returns:
        项目详情
    """
    # TODO: 实际实现需要查询数据库
    return ProjectResponse(
        id=project_id,
        name="智慧城市数据平台",
        description="基于AI的城市数据采集与分析平台",
        status="in_progress",
        priority="high",
        start_date=datetime(2024, 1, 15),
        end_date=datetime(2024, 12, 31),
        progress=0.65,
        budget=500000.0,
        spent=320000.0,
        owner_id="user-001",
        created_at=datetime(2024, 1, 10),
        updated_at=datetime.utcnow(),
    )


@router.put("/{project_id}", response_model=ProjectResponse, summary="更新项目")
async def update_project(
    project_id: str,
    project: ProjectUpdate,
    current_user: dict = Depends(get_current_user),
):
    """更新项目信息

    Args:
        project_id: 项目ID
        project: 项目更新信息

    Returns:
        更新后的项目信息
    """
    # TODO: 实际实现需要更新数据库
    return ProjectResponse(
        id=project_id,
        name=project.name or "智慧城市数据平台",
        description=project.description,
        status=project.status or "in_progress",
        priority=project.priority or "high",
        start_date=datetime(2024, 1, 15),
        end_date=datetime(2024, 12, 31),
        progress=project.progress or 0.65,
        budget=500000.0,
        spent=project.spent or 320000.0,
        owner_id="user-001",
        created_at=datetime(2024, 1, 10),
        updated_at=datetime.utcnow(),
    )


@router.delete("/{project_id}", summary="删除项目")
async def delete_project(
    project_id: str,
    current_user: dict = Depends(get_current_user),
):
    """删除项目

    Args:
        project_id: 项目ID

    Returns:
        删除结果
    """
    # TODO: 实际实现需要删除数据库记录
    return {"message": f"项目 {project_id} 已删除"}


@router.get("/{project_id}/milestones", response_model=List[MilestoneResponse], summary="获取项目里程碑")
async def list_milestones(
    project_id: str,
    current_user: dict = Depends(get_current_user),
):
    """获取项目的里程碑列表

    Args:
        project_id: 项目ID

    Returns:
        里程碑列表
    """
    # TODO: 实际实现需要查询数据库
    return [
        MilestoneResponse(
            id="ms-001",
            project_id=project_id,
            name="需求分析完成",
            description="完成所有业务需求分析文档",
            due_date=datetime(2024, 3, 31),
            status="completed",
            progress=1.0,
            created_at=datetime(2024, 1, 15),
            updated_at=datetime.utcnow(),
        ),
        MilestoneResponse(
            id="ms-002",
            project_id=project_id,
            name="系统设计评审",
            description="完成系统架构设计和评审",
            due_date=datetime(2024, 5, 31),
            status="in_progress",
            progress=0.7,
            created_at=datetime(2024, 1, 15),
            updated_at=datetime.utcnow(),
        ),
    ]


@router.post("/{project_id}/milestones", response_model=MilestoneResponse, summary="创建里程碑")
async def create_milestone(
    project_id: str,
    milestone: MilestoneCreate,
    current_user: dict = Depends(get_current_user),
):
    """为项目创建里程碑

    Args:
        project_id: 项目ID
        milestone: 里程碑创建信息

    Returns:
        创建的里程碑信息
    """
    # TODO: 实际实现需要写入数据库
    return MilestoneResponse(
        id=str(uuid.uuid4()),
        project_id=project_id,
        name=milestone.name,
        description=milestone.description,
        due_date=milestone.due_date,
        status="pending",
        progress=0.0,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )


@router.get("/{project_id}/documents", response_model=List[DocumentResponse], summary="获取项目文档")
async def list_documents(
    project_id: str,
    current_user: dict = Depends(get_current_user),
):
    """获取项目文档列表

    Args:
        project_id: 项目ID

    Returns:
        文档列表
    """
    # TODO: 实际实现需要查询数据库
    return [
        DocumentResponse(
            id="doc-001",
            project_id=project_id,
            name="需求规格说明书.pdf",
            file_type="pdf",
            file_url="/files/requirements.pdf",
            file_size=2048000,
            uploaded_by="user-001",
            version=2,
            created_at=datetime(2024, 2, 15),
        )
    ]


@router.post("/{project_id}/documents", response_model=DocumentResponse, summary="上传项目文档")
async def upload_document(
    project_id: str,
    document: DocumentCreate,
    current_user: dict = Depends(get_current_user),
):
    """上传项目文档

    Args:
        project_id: 项目ID
        document: 文档信息

    Returns:
        上传的文档信息
    """
    # TODO: 实际实现需要上传文件到存储服务
    return DocumentResponse(
        id=str(uuid.uuid4()),
        project_id=project_id,
        name=document.name,
        file_type=document.file_type,
        file_url=document.file_url,
        file_size=0,
        uploaded_by=current_user["id"],
        version=1,
        created_at=datetime.utcnow(),
    )


@router.get("/{project_id}/gantt", response_model=GanttResponse, summary="获取甘特图数据")
async def get_gantt(
    project_id: str,
    current_user: dict = Depends(get_current_user),
):
    """获取项目甘特图数据

    Args:
        project_id: 项目ID

    Returns:
        甘特图任务列表
    """
    # TODO: 实际实现需要从里程碑和任务数据生成
    return GanttResponse(
        tasks=[
            GanttTask(
                id="ms-001",
                name="需求分析",
                start_date=datetime(2024, 1, 15),
                end_date=datetime(2024, 3, 31),
                progress=1.0,
                dependencies=[],
                milestone=True,
            ),
            GanttTask(
                id="ms-002",
                name="系统设计",
                start_date=datetime(2024, 4, 1),
                end_date=datetime(2024, 5, 31),
                progress=0.7,
                dependencies=["ms-001"],
                milestone=True,
            ),
            GanttTask(
                id="task-001",
                name="前端开发",
                start_date=datetime(2024, 6, 1),
                end_date=datetime(2024, 9, 30),
                progress=0.3,
                dependencies=["ms-002"],
                milestone=False,
            ),
            GanttTask(
                id="task-002",
                name="后端开发",
                start_date=datetime(2024, 6, 1),
                end_date=datetime(2024, 10, 31),
                progress=0.25,
                dependencies=["ms-002"],
                milestone=False,
            ),
        ]
    )