"""AI路由 - 对话（SSE流式）、会话管理"""

import json
import asyncio
from datetime import datetime
from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse

from app.core.deps import get_current_user
from app.core.config import settings

router = APIRouter(prefix="/ai", tags=["AI助手"])


@router.post("/chat", summary="AI对话（SSE流式响应）")
async def chat(
    message: dict,
    current_user: dict = Depends(get_current_user),
):
    """AI对话接口，使用SSE流式返回响应

    请求体:
    {
        "message": "用户消息",
        "conversation_id": "可选的会话ID",
        "project_id": "可选的项目上下文"
    }

    Args:
        message: 对话消息
        current_user: 当前用户

    Returns:
        SSE流式响应
    """
    user_message = message.get("message", "")
    conversation_id = message.get("conversation_id")
    project_id = message.get("project_id")

    async def event_generator():
        """SSE事件生成器"""
        # TODO: 实际实现需要：
        # 1. 将用户消息发送给AI Agent服务
        # 2. 流式获取AI响应
        # 3. 返回SSE事件流

        # 模拟流式响应
        response_chunks = [
            "根据项目数据分析，",
            "当前项目整体进度为65%，",
            "与计划进度基本一致。\n\n",
            "主要风险点包括：\n",
            "1. 核心开发人员流失风险（高）\n",
            "2. 第三方API服务不稳定（高）\n\n",
            "建议：\n",
            "- 加强知识转移和文档建设\n",
            "- 准备API降级方案\n",
            "- 每周进行风险回顾会议",
        ]

        # 发送对话元数据
        yield f"data: {json.dumps({'type': 'meta', 'conversation_id': conversation_id or str(uuid.uuid4())}, ensure_ascii=False)}\n\n"

        # 流式发送内容
        for chunk in response_chunks:
            yield f"data: {json.dumps({'type': 'content', 'content': chunk}, ensure_ascii=False)}\n\n"
            await asyncio.sleep(0.05)

        # 发送完成信号
        yield f"data: {json.dumps({'type': 'done'}, ensure_ascii=False)}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/conversations", summary="获取对话列表")
async def list_conversations(
    project_id: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    """获取用户的AI对话列表

    Args:
        project_id: 可选的项目ID筛选
        page: 页码
        page_size: 每页数量

    Returns:
        对话列表
    """
    # TODO: 实际实现需要查询数据库
    # 模拟数据
    return {
        "items": [
            {
                "id": "conv-001",
                "title": "项目风险分析讨论",
                "project_id": project_id or "proj-001",
                "created_at": "2024-06-14T10:30:00Z",
                "updated_at": "2024-06-14T11:15:00Z",
                "message_count": 8,
            },
            {
                "id": "conv-002",
                "title": "里程碑进度咨询",
                "project_id": project_id or "proj-001",
                "created_at": "2024-06-13T14:00:00Z",
                "updated_at": "2024-06-13T14:30:00Z",
                "message_count": 4,
            },
        ],
        "total": 2,
        "page": page,
        "page_size": page_size,
    }


@router.get("/conversations/{conversation_id}", summary="获取对话详情")
async def get_conversation(
    conversation_id: str,
    current_user: dict = Depends(get_current_user),
):
    """获取指定对话的完整消息历史

    Args:
        conversation_id: 对话ID

    Returns:
        对话详情及消息列表
    """
    # TODO: 实际实现需要查询数据库
    # 模拟数据
    return {
        "id": conversation_id,
        "title": "项目风险分析讨论",
        "project_id": "proj-001",
        "created_at": "2024-06-14T10:30:00Z",
        "updated_at": "2024-06-14T11:15:00Z",
        "messages": [
            {
                "id": "msg-001",
                "role": "user",
                "content": "请分析当前项目的主要风险",
                "created_at": "2024-06-14T10:30:00Z",
            },
            {
                "id": "msg-002",
                "role": "assistant",
                "content": "根据项目数据分析，当前项目主要存在以下风险：\n1. 核心开发人员流失风险\n2. 第三方API服务不稳定\n3. 项目进度偏差风险",
                "created_at": "2024-06-14T10:30:30Z",
            },
            {
                "id": "msg-003",
                "role": "user",
                "content": "对于人员流失风险，有什么建议？",
                "created_at": "2024-06-14T10:31:00Z",
            },
            {
                "id": "msg-004",
                "role": "assistant",
                "content": "针对核心人员流失风险，建议采取以下措施：\n1. 建立知识转移机制，确保关键岗位有后备人员\n2. 完善项目文档，降低人员依赖\n3. 合理分配工作量，避免过度依赖个别人\n4. 定期进行团队满意度调查",
                "created_at": "2024-06-14T10:31:30Z",
            },
        ],
    }


@router.delete("/conversations/{conversation_id}", summary="删除对话")
async def delete_conversation(
    conversation_id: str,
    current_user: dict = Depends(get_current_user),
):
    """删除指定对话

    Args:
        conversation_id: 对话ID

    Returns:
        删除结果
    """
    # TODO: 实际实现需要删除数据库记录
    return {"message": f"对话 {conversation_id} 已删除"}