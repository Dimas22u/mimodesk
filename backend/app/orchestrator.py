"""Sequential multi-agent orchestrator for MimoDesk."""

from __future__ import annotations

import time
from collections.abc import Iterator
from typing import Any

from .config import AGENTS, settings
from .mimo import build_client, stream_chat
from .sse import sse


def _truncate(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    return text[:limit] + "\n…\n[truncated for context budget]"


def _brief_block(brief: dict[str, Any]) -> str:
    parts = [
        "# Project brief",
        f"**Topic:** {brief.get('topic', '').strip() or '(unspecified)'}",
        f"**Audience:** {brief.get('audience', '').strip() or 'generalists'}",
        f"**Tone:** {brief.get('tone', '').strip() or 'clear, plainspoken'}",
        f"**Length / format:** {brief.get('length', '').strip() or 'medium-length article'}",
    ]
    constraints = (brief.get("constraints") or "").strip()
    if constraints:
        parts.append("**Constraints / must-include:**\n" + constraints)
    notes = (brief.get("notes") or "").strip()
    if notes:
        parts.append("**Author notes:**\n" + notes)
    return "\n\n".join(parts)


def run_pipeline(
    *,
    brief: dict[str, Any],
    api_key: str | None,
    base_url: str | None,
    model: str | None,
) -> Iterator[str]:
    client = build_client(api_key=api_key, base_url=base_url)
    chosen_model = model or settings.model
    brief_md = _brief_block(brief)

    yield sse(
        "run_start",
        {
            "model": chosen_model,
            "agents": [a["id"] for a in AGENTS.values()],
            "started_at": time.time(),
        },
    )

    findings = ""
    draft = ""
    critique = ""
    final = ""

    # 1) Researcher
    yield sse("agent_start", {"agent": "researcher", "label": AGENTS["researcher"]["label"]})
    msgs = [
        {"role": "system", "content": AGENTS["researcher"]["system"]},
        {"role": "user", "content": brief_md},
    ]
    try:
        for piece in stream_chat(
            client=client, model=chosen_model, messages=msgs, temperature=0.35, max_tokens=1_400
        ):
            findings += piece
            yield sse("agent_token", {"agent": "researcher", "delta": piece})
    except Exception as exc:  # noqa: BLE001
        yield sse("error", {"agent": "researcher", "message": str(exc)})
        return
    findings = _truncate(findings, settings.max_findings_chars)
    yield sse("agent_done", {"agent": "researcher", "text": findings})

    # 2) Writer
    yield sse("agent_start", {"agent": "writer", "label": AGENTS["writer"]["label"]})
    msgs = [
        {"role": "system", "content": AGENTS["writer"]["system"]},
        {
            "role": "user",
            "content": (
                brief_md
                + "\n\n---\n## Research notes from RESEARCHER\n\n"
                + findings
                + "\n\nWrite the deliverable now."
            ),
        },
    ]
    try:
        for piece in stream_chat(
            client=client, model=chosen_model, messages=msgs, temperature=0.55, max_tokens=2_500
        ):
            draft += piece
            yield sse("agent_token", {"agent": "writer", "delta": piece})
    except Exception as exc:  # noqa: BLE001
        yield sse("error", {"agent": "writer", "message": str(exc)})
        return
    draft = _truncate(draft, settings.max_draft_chars)
    yield sse("agent_done", {"agent": "writer", "text": draft})

    # 3) Critic
    yield sse("agent_start", {"agent": "critic", "label": AGENTS["critic"]["label"]})
    msgs = [
        {"role": "system", "content": AGENTS["critic"]["system"]},
        {
            "role": "user",
            "content": (
                brief_md
                + "\n\n---\n## First draft from WRITER\n\n"
                + draft
                + "\n\nCritique it now."
            ),
        },
    ]
    try:
        for piece in stream_chat(
            client=client, model=chosen_model, messages=msgs, temperature=0.3, max_tokens=1_200
        ):
            critique += piece
            yield sse("agent_token", {"agent": "critic", "delta": piece})
    except Exception as exc:  # noqa: BLE001
        yield sse("error", {"agent": "critic", "message": str(exc)})
        return
    critique = _truncate(critique, settings.max_critique_chars)
    yield sse("agent_done", {"agent": "critic", "text": critique})

    # 4) Reviser
    yield sse("agent_start", {"agent": "reviser", "label": AGENTS["reviser"]["label"]})
    msgs = [
        {"role": "system", "content": AGENTS["reviser"]["system"]},
        {
            "role": "user",
            "content": (
                brief_md
                + "\n\n---\n## First draft\n\n"
                + draft
                + "\n\n---\n## Critic notes\n\n"
                + critique
                + "\n\nProduce the FINAL polished version now."
            ),
        },
    ]
    try:
        for piece in stream_chat(
            client=client, model=chosen_model, messages=msgs, temperature=0.5, max_tokens=2_500
        ):
            final += piece
            yield sse("agent_token", {"agent": "reviser", "delta": piece})
    except Exception as exc:  # noqa: BLE001
        yield sse("error", {"agent": "reviser", "message": str(exc)})
        return
    yield sse("agent_done", {"agent": "reviser", "text": final})

    yield sse(
        "run_done",
        {
            "final": final,
            "draft": draft,
            "critique": critique,
            "findings": findings,
            "finished_at": time.time(),
        },
    )
