from __future__ import annotations

from fastapi import APIRouter

from ..config import AGENTS, MODELS, PRESETS, settings

router = APIRouter(prefix="/api/meta", tags=["meta"])


@router.get("/info")
def info() -> dict:
    return {
        "models": [{"id": m, "label": label} for m, label in MODELS],
        "agents": [
            {"id": a["id"], "label": a["label"], "role": a["role"]} for a in AGENTS.values()
        ],
        "presets": list(PRESETS),
        "defaults": {
            "model": settings.model,
            "fast_model": settings.fast_model,
        },
        "limits": {
            "max_brief_chars": settings.max_brief_chars,
            "max_draft_chars": settings.max_draft_chars,
        },
    }
