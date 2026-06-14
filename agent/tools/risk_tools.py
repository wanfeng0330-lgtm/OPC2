# tools/risk_tools.py
"""风险评估工具

提供风险评估、风险趋势分析、风险热力图等工具，
供风险分析智能体调用。
"""

import logging
from typing import Optional

import httpx
from langchain_core.tools import tool

logger = logging.getLogger(__name__)

BACKEND_API_URL = "http://localhost:3000/api"


@tool
def assess_risk(
    project_id: str,
    risk_type: Optional[str] = None,
) -> dict:
    """对指定项目进行风险评估

    调用后端风险评估接口，获取项目的综合风险评分和
    各维度风险因子得分。

    Args:
        project_id: 项目ID
        risk_type: 风险类型过滤 (budget/schedule/quality/compliance)

    Returns:
        风险评估结果，包含risk_level, total_score, 
        factors, suggestions等字段
    """
    try:
        params: dict = {"projectId": project_id}
        if risk_type:
            params["riskType"] = risk_type

        response = httpx.get(
            f"{BACKEND_API_URL}/risk/assess",
            params=params,
            timeout=30.0,
        )
        response.raise_for_status()
        data = response.json()

        logger.info(f"风险评估完成: 项目{project_id}, 风险等级{data.get('risk_level')}")
        return {
            "project_id": project_id,
            "risk_level": data.get("risk_level", "unknown"),
            "total_score": data.get("total_score", 0),
            "budget_deviation": data.get("budget_deviation", 0),
            "cost_overrun": data.get("cost_overrun", 0),
            "schedule_delay": data.get("schedule_delay", 0),
            "quality_issues": data.get("quality_issues", 0),
            "factors": data.get("factors", []),
            "suggestions": data.get("suggestions", []),
        }

    except httpx.HTTPError as e:
        logger.error(f"风险评估HTTP错误: {e}")
        return {"error": f"风险评估失败: {str(e)}"}
    except Exception as e:
        logger.error(f"风险评估异常: {e}")
        return {"error": f"风险评估异常: {str(e)}"}


@tool
def get_risk_trend(
    project_id: str,
    period: str = "6m",
) -> dict:
    """获取项目风险趋势数据

    查询项目在指定时间段内的风险评分变化趋势，
    用于分析风险走向和预警。

    Args:
        project_id: 项目ID
        period: 时间周期 (3m/6m/1y/all)，默认6个月

    Returns:
        风险趋势数据，包含dates, scores, risk_levels等字段
    """
    try:
        response = httpx.get(
            f"{BACKEND_API_URL}/risk/trend",
            params={"projectId": project_id, "period": period},
            timeout=30.0,
        )
        response.raise_for_status()
        data = response.json()

        logger.info(f"获取风险趋势成功: 项目{project_id}")
        return {
            "project_id": project_id,
            "period": period,
            "dates": data.get("dates", []),
            "scores": data.get("scores", []),
            "risk_levels": data.get("risk_levels", []),
            "trend_direction": data.get("trend_direction", "stable"),
        }

    except httpx.HTTPError as e:
        logger.error(f"获取风险趋势HTTP错误: {e}")
        return {"error": f"获取风险趋势失败: {str(e)}"}
    except Exception as e:
        logger.error(f"获取风险趋势异常: {e}")
        return {"error": f"获取风险趋势异常: {str(e)}"}


@tool
def get_risk_heatmap(
    dimension: str = "department",
    period: str = "current",
) -> dict:
    """获取风险热力图数据

    按指定维度（部门、项目类型等）生成风险热力图数据，
    用于全局风险态势感知。

    Args:
        dimension: 热力图维度 (department/project_type/risk_category)
        period: 时间范围 (current/quarter/year)

    Returns:
        热力图数据，包含matrix, labels, max_score等字段
    """
    try:
        response = httpx.get(
            f"{BACKEND_API_URL}/risk/heatmap",
            params={"dimension": dimension, "period": period},
            timeout=30.0,
        )
        response.raise_for_status()
        data = response.json()

        logger.info(f"获取风险热力图成功: 维度{dimension}")
        return {
            "dimension": dimension,
            "period": period,
            "matrix": data.get("matrix", []),
            "row_labels": data.get("row_labels", []),
            "col_labels": data.get("col_labels", []),
            "max_score": data.get("max_score", 100),
        }

    except httpx.HTTPError as e:
        logger.error(f"获取风险热力图HTTP错误: {e}")
        return {"error": f"获取风险热力图失败: {str(e)}"}
    except Exception as e:
        logger.error(f"获取风险热力图异常: {e}")
        return {"error": f"获取风险热力图异常: {str(e)}"}