# main.py
"""FastAPI服务入口

提供多智能体工作流的HTTP API接口，支持同步和流式响应。
"""

import asyncio
import json
import logging
import os
import uuid
from datetime import datetime
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sse_starlette.sse import EventSourceResponse

from graph.workflow import run_workflow, compile_workflow
from graph.state import AgentState

# 加载环境变量
load_dotenv()

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# 创建FastAPI应用
app = FastAPI(
    title="LangGraph多智能体服务",
    description="基于LangGraph的项目管理多智能体系统",
    version="1.0.0",
)

# CORS中间件配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境应配置具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================== 请求/响应模型 ====================


class ChatRequest(BaseModel):
    """聊天请求"""
    query: str
    session_id: Optional[str] = None


class WorkflowRequest(BaseModel):
    """工作流请求"""
    query: str
    session_id: Optional[str] = None
    include_trace: bool = False


class HealthResponse(BaseModel):
    """健康检查响应"""
    status: str
    timestamp: str
    version: str


class ChatResponse(BaseModel):
    """聊天响应"""
    response: str
    session_id: str


class WorkflowResponse(BaseModel):
    """工作流响应"""
    query: str
    session_id: str
    intent: str
    entities: dict
    final_response: str
    needs_review: bool
    review_status: str
    agent_trace: Optional[list] = None
    error: Optional[str] = None


# ==================== API端点 ====================


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """健康检查端点

    检查服务是否正常运行。
    """
    return HealthResponse(
        status="healthy",
        timestamp=datetime.now().isoformat(),
        version="1.0.0",
    )


@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """聊天端点（同步）

    处理用户查询，返回最终响应。
    不包含执行轨迹等详细信息。
    """
    session_id = request.session_id or str(uuid.uuid4())

    try:
        logger.info(f"收到聊天请求: session={session_id}, query='{request.query[:50]}...'")

        # 运行工作流
        result = await run_workflow(request.query, session_id)

        return ChatResponse(
            response=result.get("final_response", ""),
            session_id=session_id,
        )

    except Exception as e:
        logger.error(f"处理聊天请求失败: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat/stream")
async def chat_stream_endpoint(request: ChatRequest):
    """聊天端点（流式/SSE）

    通过Server-Sent Events流式返回响应，支持实时反馈。
    """
    session_id = request.session_id or str(uuid.uuid4())

    async def event_generator():
        """生成SSE事件流"""
        try:
            logger.info(
                f"收到流式聊天请求: session={session_id}, "
                f"query='{request.query[:50]}...'"
            )

            # 发送开始事件
            yield {
                "event": "start",
                "data": json.dumps({
                    "session_id": session_id,
                    "query": request.query,
                }),
            }

            # 运行工作流（目前是完整运行，未来可改为逐步推送）
            result = await run_workflow(request.query, session_id)

            # 发送意图识别事件
            yield {
                "event": "intent",
                "data": json.dumps({
                    "intent": result.get("intent"),
                    "entities": result.get("entities"),
                }),
            }

            # 发送执行进度事件
            trace = result.get("agent_trace", [])
            for step in trace:
                yield {
                    "event": "progress",
                    "data": json.dumps({
                        "agent": step.get("agent_name"),
                        "duration": step.get("duration_ms"),
                    }),
                }

            # 发送完成事件
            yield {
                "event": "complete",
                "data": json.dumps({
                    "response": result.get("final_response"),
                    "needs_review": result.get("needs_review"),
                }),
            }

        except Exception as e:
            logger.error(f"流式处理失败: {e}")
            yield {
                "event": "error",
                "data": json.dumps({"error": str(e)}),
            }

    return EventSourceResponse(event_generator())


@app.post("/workflow", response_model=WorkflowResponse)
async def workflow_endpoint(request: WorkflowRequest):
    """工作流端点（完整结果）

    返回完整的工作流执行结果，包括执行轨迹。
    用于调试和可解释性展示。
    """
    session_id = request.session_id or str(uuid.uuid4())

    try:
        logger.info(
            f"收到工作流请求: session={session_id}, "
            f"query='{request.query[:50]}...', "
            f"include_trace={request.include_trace}"
        )

        # 运行工作流
        result = await run_workflow(request.query, session_id)

        # 构建响应
        response = WorkflowResponse(
            query=request.query,
            session_id=session_id,
            intent=result.get("intent", ""),
            entities=result.get("entities", {}),
            final_response=result.get("final_response", ""),
            needs_review=result.get("needs_review", False),
            review_status=result.get("review_status", "none"),
            error=result.get("error"),
        )

        # 根据请求包含执行轨迹
        if request.include_trace:
            response.agent_trace = result.get("agent_trace", [])

        return response

    except Exception as e:
        logger.error(f"处理工作流请求失败: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/workflow/visualize")
async def workflow_visualize_endpoint():
    """工作流可视化端点

    返回工作流图的Mermaid可视化表示。
    """
    try:
        # 编译工作流获取图结构
        workflow = compile_workflow()

        # 获取节点和边信息
        nodes = []
        edges = []

        # 从工作流获取节点（LangGraph内部结构）
        for node_name in workflow.nodes:
            nodes.append({
                "id": node_name,
                "label": node_name,
                "type": "node",
            })

        # 构建Mermaid图定义
        mermaid_code = """
graph TD
    requirement[需求分析]
    knowledge[知识检索]
    risk[风险分析]
    report[报告生成]
    review[审核]
    format_response[格式化响应]
    error_handler[错误处理]

    requirement --> knowledge
    knowledge --> risk
    knowledge --> report
    knowledge --> format_response
    risk --> format_response
    report --> review
    review --> format_response
    format_response --> END
    error_handler --> END
"""

        return {
            "mermaid": mermaid_code,
            "nodes": nodes,
        }

    except Exception as e:
        logger.error(f"获取工作流可视化失败: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== 启动事件 ====================


@app.on_event("startup")
async def startup_event():
    """服务启动事件"""
    logger.info("多智能体服务启动中...")
    logger.info(f"OpenAI API Base: {os.getenv('OPENAI_API_BASE', 'default')}")
    logger.info(f"模型: {os.getenv('OPENAI_MODEL', 'gpt-4o-mini')}")

    # 预编译工作流
    try:
        compile_workflow()
        logger.info("工作流预编译完成")
    except Exception as e:
        logger.warning(f"工作流预编译失败: {e}")

    logger.info("多智能体服务启动完成")


@app.on_event("shutdown")
async def shutdown_event():
    """服务关闭事件"""
    logger.info("多智能体服务关闭中...")
    logger.info("多智能体服务已关闭")


# ==================== 主入口 ====================


def main():
    """主入口函数"""
    import uvicorn

    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))
    debug = os.getenv("DEBUG", "false").lower() == "true"

    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=debug,
        log_level="info",
    )


if __name__ == "__main__":
    main()