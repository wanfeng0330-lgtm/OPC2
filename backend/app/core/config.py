"""应用配置模块 - 使用 pydantic-settings 管理环境变量"""

from typing import List

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """应用配置类，从环境变量读取配置"""

    # 数据库配置
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/pm_insight"

    # Supabase 配置
    SUPABASE_URL: str = "http://localhost:54321"
    SUPABASE_KEY: str = ""
    SUPABASE_ANON_KEY: str = ""

    # JWT 安全配置
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15

    # AI Agent 服务地址
    AGENT_SERVICE_URL: str = "http://localhost:8001"

    # CORS 跨域配置
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
    }


settings = Settings()
