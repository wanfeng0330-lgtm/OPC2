"""审核路由 - 列表、批准、驳回"""

from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.schemas.review import (
    ReviewAction, ReviewRecordResponse,
    ReviewListItem, ReviewListResponse,
)
from app.core.deps import get_current_user, require_role

router = APIRouter(prefix="/review", tags=["审核管理"])


@router.get("", response_model=ReviewListResponse, summary="获取待审核列表")
async def list_reviews(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(require_role(["admin", "manager"])),
):
    """获取待审核报告列表

    仅管理员和项目经理可访问

    Args:
        status: 审核状态筛选
        page: 页码
        page_size: 每页数量

    Returns:
        待审核列表
    """
    # TODO: 实际实现需要查询数据库
    # 模拟数据
    return ReviewListResponse(
        items=[
            ReviewListItem(
                id="review-001",
                report_id="report-002",
                report_title="风险分析报告-2024年6月",
                report_type="risk",
                submitted_by="user-002",
                submitted_at=datetime(2024, 6, 10),
                status="pending_review",
            ),
            ReviewListItem(
                id="review-002",
                report_id="report-003",
                report_title="里程碑完成报告-系统设计",
                report_type="milestone",
                submitted_by="user-001",
                submitted_at=datetime(2024, 6, 12),
                status="pending_review",
            ),
        ],
        total=2,
        page=page,
        page_size=page_size,
    )


@router.post("/{report_id}/approve", response_model=ReviewRecordResponse, summary="批准报告")
async def approve_report(
    report_id: str,
    action: ReviewAction,
    current_user: dict = Depends(require_role(["admin", "manager"])),
):
    """批准报告审核

    Args:
        report_id: 报告ID
        action: 审核操作（含批注）

    Returns:
        审核记录
    """
    # TODO: 实际实现需要：
    # 1. 更新报告状态为 approved
    # 2. 创建审核记录
    # 3. 通知报告提交者
    return ReviewRecordResponse(
        id="review-record-new",
        report_id=report_id,
        reviewer_id=current_user["id"],
        action="approved",
        comment=action.comment,
        reviewed_at=datetime.utcnow(),
    )


@router.post("/{report_id}/reject", response_model=ReviewRecordResponse, summary="驳回报告")
async def reject_report(
    report_id: str,
    action: ReviewAction,
    current_user: dict = Depends(require_role(["admin", "manager"])),
):
    """驳回报告审核

    Args:
        report_id: 报告ID
        action: 审核操作（必须包含驳回原因）

    Returns:
        审核记录
    """
    # TODO: 实际实现需要：
    # 1. 更新报告状态为 rejected
    # 2. 创建审核记录
    # 3. 通知报告提交者
    return ReviewRecordResponse(
        id="review-record-new",
        report_id=report_id,
        reviewer_id=current_user["id"],
        action="rejected",
        comment=action.comment or "报告内容不完善，请修改后重新提交",
        reviewed_at=datetime.utcnow(),
    )