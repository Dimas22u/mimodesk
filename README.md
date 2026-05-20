# MimoDesk

> **A panel of MiMo agents.**
> Researcher → Writer → Critic → Reviser. One brief in, one polished deliverable out. Powered by [Xiaomi MiMo](https://platform.xiaomimimo.com/).

MimoDesk is a multi-agent writing workspace. You drop a brief — topic,
audience, tone, length, must-includes — and four MiMo agents take turns
collaborating on it in a single streaming run:

1. **Researcher** builds a structured note (audience & angle, key facts,
   counter-arguments, open questions).
2. **Writer** turns the note into a first draft of the deliverable.
3. **Critic** roasts the draft with concrete, paragraph-level fixes.
4. **Reviser** applies every actionable critique and emits the final piece.

You watch all four columns stream live, then download the final markdown.

It is the fourth of five reference projects in the **MimoCoder / MimoNovel /
MimoLens / MimoSchool / MimoDesk** portfolio built for the
[MiMo 100T Creator Incentive program](https://100t.xiaomimimo.com/).

---

## Why MimoDesk

- **Multi-agent ≠ multiple chatbots.** Each agent has its own role-specific
  system prompt, temperature, and max-tokens budget. The orchestrator threads
  the brief and the previous agents' outputs into the next agent's context
  on every step — this is how good editorial work is actually done.
- **One model, four jobs.** Showcases MiMo's reasoning quality across four
  distinct rhetorical modes (research, prose, critique, revision) without
  swapping models, lawyering prompts, or chaining external services.
- **Structured outputs.** The Researcher and Critic emit explicitly structured
  markdown (sections + bullets) the next agent can rely on.
- **Bring-your-own-key (BYOK).** Your MiMo key lives in `localStorage` and is
  forwarded per request. The backend never logs or persists it.
- **Open-source, MIT-licensed.** Clone, deploy, fork, rebrand.

---

## Quickstart (< 5 minutes)

```bash
git clone https://github.com/Dimas22u/mimodesk.git
cd mimodesk

# Terminal 1 — backend
cd backend
poetry install
poetry run uvicorn app.main:app --reload --port 8004

# Terminal 2 — frontend
cd frontend
npm install
npm run dev
```

Visit <http://localhost:5177>, click **Settings**, paste your MiMo API key from
<https://platform.xiaomimimo.com/>, type a brief (or apply one of the
*1 200-word blog post / Executive memo / Tutorial / ELI5* presets), and hit
**Run panel**.

Each agent streams into its own column. When the run finishes, scroll down for
the final deliverable and click **Download .md**.

---

## Architecture

```
                  ┌────────────────────────────┐
       brief ──▶  │ Researcher (mimo-v2.5-pro) │ ──▶ findings.md
                  └────────────────────────────┘
                              │
                  ┌───────────▼────────────────┐
                  │ Writer    (mimo-v2.5-pro)  │ ──▶ draft.md
                  └───────────┬────────────────┘
                              │
                  ┌───────────▼────────────────┐
                  │ Critic    (mimo-v2.5-pro)  │ ──▶ critique.md
                  └───────────┬────────────────┘
                              │
                  ┌───────────▼────────────────┐
                  │ Reviser   (mimo-v2.5-pro)  │ ──▶ final.md
                  └────────────────────────────┘
```

The orchestrator lives in [`backend/app/orchestrator.py`](backend/app/orchestrator.py)
and emits SSE events the browser consumes in real time:

| Event         | Payload                                       |
| ------------- | --------------------------------------------- |
| `run_start`   | `{ model, agents, started_at }`               |
| `agent_start` | `{ agent, label }`                            |
| `agent_token` | `{ agent, delta }`                            |
| `agent_done`  | `{ agent, text }`                             |
| `run_done`    | `{ final, draft, critique, findings, finished_at }` |
| `error`       | `{ agent?, message }`                         |

---

## API

```http
POST /api/desk/run     application/json   → text/event-stream
GET  /api/meta/info
GET  /healthz
```

See [`backend/app/api/run.py`](backend/app/api/run.py) for the request schema.

---

## Limits

- 8 000-char brief cap
- 12 000-char findings / 24 000-char draft / 12 000-char critique caps
- API key never written to disk; brief & outputs never persisted by the
  backend (the frontend keeps the brief in `localStorage` so you don't lose
  work on refresh)

---

## License

MIT — see [LICENSE](LICENSE).
