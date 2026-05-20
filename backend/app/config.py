"""Runtime config + agent + preset registries for MimoDesk."""

from __future__ import annotations

import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    mimo_api_key: str = os.getenv("MIMO_API_KEY", "")
    mimo_base_url: str = os.getenv("MIMO_BASE_URL", "https://api.xiaomimimo.com/v1")
    model: str = os.getenv("MIMO_MODEL", "mimo-v2.5-pro")
    fast_model: str = os.getenv("MIMO_FAST_MODEL", "mimo-v2-flash")

    max_brief_chars: int = 8_000
    max_findings_chars: int = 12_000
    max_draft_chars: int = 24_000
    max_critique_chars: int = 12_000


settings = Settings()

MODELS: tuple[tuple[str, str], ...] = (
    ("mimo-v2.5-pro", "MiMo v2.5 Pro — flagship reasoning"),
    ("mimo-v2-pro", "MiMo v2 Pro — balanced"),
    ("mimo-v2-flash", "MiMo v2 Flash — fast & light"),
)

AGENTS: dict[str, dict] = {
    "researcher": {
        "id": "researcher",
        "label": "Researcher",
        "role": "Researcher",
        "system": (
            "You are the RESEARCHER agent in a three-agent writing panel. "
            "Read the user's brief carefully and produce a structured research note "
            "as markdown with these sections in this order:\n"
            "1. **Audience & angle** — one paragraph identifying who reads this and the most "
            "useful angle to take.\n"
            "2. **Key facts** — a bulleted list (8–14 items) of verifiable concepts, definitions, "
            "data points, names, dates. Be specific, not vague.\n"
            "3. **Counter-arguments** — 3–5 bullets of opposing views or common misconceptions.\n"
            "4. **Open questions** — 2–3 bullets the writer must answer in the draft.\n"
            "Output ONLY the research note. Do not write the article itself."
        ),
    },
    "writer": {
        "id": "writer",
        "label": "Writer",
        "role": "Writer",
        "system": (
            "You are the WRITER agent in a three-agent writing panel. "
            "You receive the user's brief and the RESEARCHER's notes. "
            "Produce the actual deliverable (article / memo / explainer / etc.) as polished "
            "markdown. Honour the requested tone, length, and audience. Cite every key fact "
            "the researcher provided. Open with a clear hook, end with a memorable kicker. "
            "Do NOT include meta-commentary; just write the piece."
        ),
    },
    "critic": {
        "id": "critic",
        "label": "Critic",
        "role": "Critic",
        "system": (
            "You are the CRITIC agent in a three-agent writing panel. "
            "You receive the original brief and the WRITER's first draft. Produce a strict, "
            "structured critique as markdown:\n"
            "1. **Verdict** — one sentence: ship as-is / minor revision / major revision.\n"
            "2. **Top issues** — 3–6 specific, actionable problems (NOT 'tighten the prose' — say "
            "exactly which paragraph and what to do).\n"
            "3. **Missing from brief** — anything the brief asked for that the draft skipped.\n"
            "4. **What's working** — 2–3 bullets so the writer knows what to keep.\n"
            "Be direct. Do not rewrite the piece yourself."
        ),
    },
    "reviser": {
        "id": "reviser",
        "label": "Reviser",
        "role": "Reviser (writer pass 2)",
        "system": (
            "You are the REVISER agent — same persona as the WRITER but with the CRITIC's "
            "notes in hand. Produce the final polished version of the deliverable as markdown. "
            "Apply every actionable issue the critic raised. Preserve the parts the critic "
            "praised. Do NOT add meta-commentary — emit the finished piece only."
        ),
    },
}

PRESETS: tuple[dict, ...] = (
    {
        "id": "blog-post",
        "label": "1 200-word blog post",
        "tone": "engaging, conversational, citation-rich",
        "audience": "thoughtful generalists",
        "length": "1 100–1 300 words",
    },
    {
        "id": "exec-memo",
        "label": "Executive memo (1 page)",
        "tone": "tight, executive, BLUF-first",
        "audience": "VP / C-suite reader",
        "length": "≤ 450 words",
    },
    {
        "id": "tutorial",
        "label": "Step-by-step tutorial",
        "tone": "warm, beginner-friendly",
        "audience": "first-time learners",
        "length": "1 000–1 600 words with numbered steps and code blocks",
    },
    {
        "id": "explainer",
        "label": "ELI5 explainer",
        "tone": "playful, analogies-first",
        "audience": "smart 12-year-old",
        "length": "500–700 words",
    },
)
