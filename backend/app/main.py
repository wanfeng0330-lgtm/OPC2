"""FastAPI 应用入口 - PM Insight Copilot API"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.v1.router import router as v1_router

# 创建 FastAPI 应用实例
app = FastAPI(
    title="PM Insight Copilot API",
    description="项目管理智能助手后端服务，提供项目管理、知识库、风险评估、报告生成、审核和AI对话等功能。",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# 配置 CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册 API 路由
app.include_router(v1_router)


@app.get("/health", tags=["系统"])
async def health_check():
    """健康检查接口

    用于检查服务是否正常运行

    Returns:
        健康状态信息
    """
    return {
        "status": "healthy",
        "service": "PM Insight Copilot API",
        "version": "1.0.0",
    }


@app.on_event("startup")
async def startup_event():
    """应用启动事件

    执行应用启动时的初始化操作
    """
    # TODO: 初始化数据库连接池
    # TODO: 初始化 AI Agent 连接
    print("PM Insight Copilot API 启动完成")


@app.on_event("shutdown")
async def shutdown_event():
    """应用关闭事件

    执行应用关闭时的清理操作
    """
    # TODO: 关闭数据库连接池
    print("PM Insight Copilot API 关闭完成")