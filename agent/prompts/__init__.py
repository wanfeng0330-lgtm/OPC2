# prompts/__init__.py
"""提示词模板模块"""

import os
from pathlib import Path

PROMPTS_DIR = Path(__file__).parent


def load_prompt(name: str) -> str:
    """加载提示词模板

    Args:
        name: 提示词文件名（不含扩展名）

    Returns:
        提示词文本内容
    """
    prompt_path = PROMPTS_DIR / f"{name}.txt"
    if not prompt_path.exists():
        raise FileNotFoundError(f"提示词文件不存在: {prompt_path}")
    return prompt_path.read_text(encoding="utf-8")


__all__ = ["load_prompt", "PROMPTS_DIR"]