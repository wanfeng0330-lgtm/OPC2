# tools/report_tools.py
"""报告生成工具

提供报告生成和模板获取工具，供报告生成智能体调用。
"""

import logging
from typing import Optional

import httpx
from langchain_core.tools import tool

logger = logging.getLogger(__name__)

BACKEND_API_URL = "http://localhost:3000/api"


@tool
def generate_report(
    project_id: str,
    report_type: str,
    sections: Optional[list[str]] = None,
    include_risk: bool = True,
    include_progress: bool = True,
) -> dict:
    """生成项目报告

    根据项目数据和模板生成结构化报告，支持多种报告类型。
    报告内容包含项目概况、风险分析、进度跟踪等章节。

    Args:
        project_id: 项目ID
        report_type: 报告类型 
            (diagnosis-诊断报告/monthly-月报/retrospective-复盘报告)
        sections: 自定义章节列表，为空时使用默认模板
        include_risk: 是否包含风险分析章节
        include_progress: 是否包含进度跟踪章节

    Returns:
        生成的报告数据，包含report_id, title, sections等字段
    """
    try:
        payload: dict = {
            "projectId": project_id,
            "reportType": report_type,
            "includeRisk": include_risk,
            "includeProgress": include_progress,
        }
        if sections:
            payload["sections"] = sections

        response = httpx.post(
            f"{BACKEND_API_URL}/reports/generate",
            json=payload,
            timeout=60.0,
        )
        response.raise_for_status()
        data = response.json()

        logger.info(f"报告生成成功: 项目{project_id}, 类型{report_type}")
        return {
            "report_id": data.get("id", ""),
            "project_id": project_id,
            "report_type": report_type,
            "title": data.get("title", ""),
            "sections": data.get("sections", []),
            "generated_at": data.get("generated_at", ""),
            "status": data.get("status", "draft"),
        }

    except httpx.HTTPError as e:
        logger.error(f"报告生成HTTP错误: {e}")
        return {"error": f"报告生成失败: {str(e)}"}
    except Exception as e:
        logger.error(f"报告生成异常: {e}")
        return {"error": f"报告生成异常: {str(e)}"}


@tool
def get_report_template(report_type: str) -> dict:
    """获取报告模板

    获取指定类型报告的模板结构，包含章节定义、
    必填字段、格式要求等信息。

    Args:
        report_type: 报告类型
            (diagnosis-诊断报告/monthly-月报/retrospective-复盘报告)

    Returns:
        报告模板，包含sections定义和format_spec格式规范
    """
    # 内置报告模板定义
    templates = {
        "diagnosis": {
            "name": "项目诊断报告",
            "description": "全面分析项目当前状态，识别问题和风险",
            "sections": [
                {
                    "title": "项目概况",
                    "required": True,
                    "description": "项目基本信息、目标、范围概述",
                },
                {
                    "title": "进度分析",
                    "required": True,
                    "description": "项目进度对比计划，偏差分析",
                },
                {
                    "title": "成本分析",
                    "required": True,
                    "description": "预算执行情况，成本偏差分析",
                },
                {
                    "title": "风险评估",
                    "required": True,
                    "description": "当前风险等级、关键风险因子、缓解措施",
                },
                {
                    "title": "问题清单",
                    "required": True,
                    "description": "当前存在的问题及严重程度",
                },
                {
                    "title": "改进建议",
                    "required": False,
                    "description": "针对性的改进措施和建议",
                },
            ],
            "format_spec": {
                "max_pages": 15,
                "chart_required": True,
                "needs_review_threshold": "high_risk",
            },
        },
        "monthly": {
            "name": "项目月报",
            "description": "项目月度进展汇报，包含关键指标和里程碑",
            "sections": [
                {
                    "title": "月度概况",
                    "required": True,
                    "description": "本月工作概述和关键成果",
                },
                {
                    "title": "关键指标",
                    "required": True,
                    "description": "SPI、CPI、风险评分等核心指标",
                },
                {
                    "title": "里程碑进展",
                    "required": True,
                    "description": "里程碑完成情况和偏差说明",
                },
                {
                    "title": "风险与问题",
                    "required": True,
                    "description": "本月新增风险和未解决问题",
                },
                {
                    "title": "下月计划",
                    "required": True,
                    "description": "下月工作计划和重点任务",
                },
            ],
            "format_spec": {
                "max_pages": 8,
                "chart_required": True,
                "needs_review_threshold": "budget_overrun_10pct",
            },
        },
        "retrospective": {
            "name": "项目复盘报告",
            "description": "项目结束后的经验总结和教训提炼",
            "sections": [
                {
                    "title": "项目总结",
                    "required": True,
                    "description": "项目整体完成情况和目标达成度",
                },
                {
                    "title": "成功经验",
                    "required": True,
                    "description": "值得推广的做法和经验",
                },
                {
                    "title": "问题与教训",
                    "required": True,
                    "description": "遇到的问题和改进方向",
                },
                {
                    "title": "数据分析",
                    "required": True,
                    "description": "项目全周期数据对比分析",
                },
                {
                    "title": "知识沉淀",
                    "required": False,
                    "description": "可复用的知识资产和模板",
                },
            ],
            "format_spec": {
                "max_pages": 12,
                "chart_required": False,
                "needs_review_threshold": "none",
            },
        },
    }

    template = templates.get(report_type)
    if template:
        logger.info(f"获取报告模板成功: {report_type}")
        return {"report_type": report_type, "template": template}

    logger.warning(f"未找到报告模板: {report_type}")
    return {
        "error": f"未找到报告模板: {report_type}",
        "available_types": list(templates.keys()),
    }