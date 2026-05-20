"""OpenAI SDK wrapper pointed at MiMo."""

from __future__ import annotations

from typing import Any, Iterator

from openai import OpenAI

from .config import settings


def build_client(api_key: str | None = None, base_url: str | None = None) -> OpenAI:
    key = (api_key or settings.mimo_api_key or "").strip()
    if not key:
        raise PermissionError(
            "MiMo API key missing — paste it in the Settings dialog (BYOK) or set MIMO_API_KEY."
        )
    return OpenAI(api_key=key, base_url=(base_url or settings.mimo_base_url).rstrip("/"))


def stream_chat(
    *,
    client: OpenAI,
    model: str,
    messages: list[dict[str, Any]],
    temperature: float = 0.4,
    max_tokens: int = 2_000,
) -> Iterator[str]:
    response = client.chat.completions.create(
        model=model,
        messages=messages,
        temperature=temperature,
        max_tokens=max_tokens,
        stream=True,
    )
    for chunk in response:
        delta = chunk.choices[0].delta
        piece = getattr(delta, "content", None)
        if piece:
            yield piece
