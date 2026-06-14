"""API V1 路由聚合 - 汇总所有子路由"""

from fastapi import APIRouter

from app.api.v1 import auth, projects, knowledge, risk, reports, review, ai

router = APIRouter(prefix="/api/v1")

# 注册所有子路由
router.include_router(auth.router)
router.include_router(projects.router)
router.include_router(knowledge.router)
router.include_router(risk.router)
router.include_router(reports.router)
router.include_router(review.router)
router.include_router(ai.router)