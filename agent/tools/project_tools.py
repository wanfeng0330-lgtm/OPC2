# tools/project_tools.py
"""项目查询工具

提供项目信息查询、项目列表获取、项目进度查询等工具，
供智能体调用以获取项目相关数据。
"""

import logging
from typing import Optional

import httpx
from langchain_core.tools import tool

logger = logging.getLogger(__name__)

# 后端API基础URL，从环境变量获取
BACKEND_API_URL = "http://localhost:3000/api"


@tool
def query_project(project_name: str) -> dict:
    """根据项目名称查询项目详细信息

    获取项目的基本信息，包括项目名称、预算、成本、进度、
    风险等级等关键数据。

    Args:
        project_name: 项目名称，支持模糊匹配

    Returns:
        项目详细信息字典，包含id, name, budget, cost, 
        progress, risk_level等字段
    """
    try:
        response = httpx.get(
            f"{BACKEND_API_URL}/projects",
            params={"name": project_name},
            timeout=30.0,
        )
        response.raise_for_status()
        data = response.json()

        if data and isinstance(data, list) and len(data) > 0:
            project = data[0]
            logger.info(f"查询项目成功: {project_name}")
            return {
                "id": project.get("id"),
                "name": project.get("name", project_name),
                "budget": project.get("budget", 0),
                "cost": project.get("cost", 0),
                "progress": project.get("progress", 0),
                "risk_level": project.get("risk_level", "unknown"),
                "status": project.get("status", "unknown"),
                "start_date": project.get("start_date", ""),
                "end_date": project.get("end_date", ""),
                "manager": project.get("manager", ""),
            }

        logger.warning(f"未找到项目: {project_name}")
        return {"error": f"未找到项目: {project_name}"}

    except httpx.HTTPError as e:
        logger.error(f"查询项目HTTP错误: {e}")
        return {"error": f"查询项目失败: {str(e)}"}
    except Exception as e:
        logger.error(f"查询项目异常: {e}")
        return {"error": f"查询项目异常: {str(e)}"}


@tool
def list_projects(
    status: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    """获取项目列表

    分页获取项目列表，支持按状态过滤。

    Args:
        status: 项目状态过滤 (active/completed/paused/cancelled)
        page: 页码，从1开始
        page_size: 每页数量

    Returns:
        项目列表及分页信息，包含projects列表和total总数
    """
    try:
        params: dict = {"page": page, "pageSize": page_size}
        if status:
            params["status"] = status

        response = httpx.get(
            f"{BACKEND_API_URL}/projects",
            params=params,
            timeout=30.0,
        )
        response.raise_for_status()
        data = response.json()

        logger.info(f"获取项目列表成功, 共{data.get('total', 0)}条")
        return {
            "projects": data.get("items", []),
            "total": data.get("total", 0),
            "page": page,
            "page_size": page_size,
        }

    except httpx.HTTPError as e:
        logger.error(f"获取项目列表HTTP错误: {e}")
        return {"error": f"获取项目列表失败: {str(e)}"}
    except Exception as e:
        logger.error(f"获取项目列表异常: {e}")
        return {"error": f"获取项目列表异常: {str(e)}"}


@tool
def get_project_progress(project_id: str) -> dict:
    """获取项目进度详情

    查询项目的详细进度信息，包括各阶段的完成情况、
    里程碑状态、关键节点等。

    Args:
        project_id: 项目ID

    Returns:
        项目进度详情，包含overall_progress, milestones, 
        phases等字段
    """
    try:
        response = httpx.get(
            f"{BACKEND_API_URL}/projects/{project_id}/progress",
            timeout=30.0,
        )
        response.raise_for_status()
        data = response.json()

        logger.info(f"获取项目进度成功: {project_id}")
        return {
            "project_id": project_id,
            "overall_progress": data.get("overall_progress", 0),
            "milestones": data.get("milestones", []),
            "phases": data.get("phases", []),
            "schedule_status": data.get("schedule_status", "on_track"),
            "last_updated": data.get("last_updated", ""),
        }

    except httpx.HTTPError as e:
        logger.error(f"获取项目进度HTTP错误: {e}")
        return {"error": f"获取项目进度失败: {str(e)}"}
    except Exception as e:
        logger.error(f"获取项目进度异常: {e}")
        return {"error": f"获取项目进度异常: {str(e)}"}