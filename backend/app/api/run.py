"""POST /api/desk/run — orchestrate Researcher → Writer → Critic → Reviser pipeline."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from ..config import settings
from ..orchestrator import run_pipeline

router = APIRouter(prefix="/api/desk", tags=["desk"])


class Brief(BaseModel):
    topic: str
    audience: str | None = None
    tone: str | None = None
    length: str | None = None
    constraints: str | None = None
    notes: str | None = None


class RunRequest(BaseModel):
    brief: Brief
    model: str | None = None
    api_key: str | None = None
    base_url: str | None = None


@router.post("/run")
def run(req: RunRequest) -> StreamingResponse:
    topic = (req.brief.topic or "").strip()
    if not topic:
        raise HTTPException(status_code=400, detail="brief.topic is required")
    brief_dict = req.brief.model_dump()
    if len(topic) > settings.max_brief_chars:
        raise HTTPException(status_code=413, detail="brief too long")

    def gen():
        yield from run_pipeline(
            brief=brief_dict,
            api_key=req.api_key,
            base_url=req.base_url,
            model=req.model,
        )

    return StreamingResponse(gen(), media_type="text/event-stream")
