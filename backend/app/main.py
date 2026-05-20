"""FastAPI entry point for MimoDesk."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import meta, run
from .config import settings

app = FastAPI(
    title="MimoDesk",
    description="Multi-agent workspace powered by Xiaomi MiMo (BYOK).",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(meta.router)
app.include_router(run.router)


@app.get("/healthz")
def healthz() -> dict:
    return {"ok": True, "model": settings.model}
