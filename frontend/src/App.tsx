import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Sparkles,
  Settings as SettingsIcon,
  Github,
  Play,
  Square,
  Download,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { api } from "./lib/api";
import { useDesk } from "./lib/store";
import { AgentColumn } from "./components/AgentColumn";
import { SettingsDialog } from "./components/SettingsDialog";
import type { AgentKey, AgentState, MetaInfo } from "./lib/types";

const AGENT_ORDER: AgentKey[] = ["researcher", "writer", "critic", "reviser"];
const AGENT_LABEL: Record<AgentKey, string> = {
  researcher: "Researcher",
  writer: "Writer",
  critic: "Critic",
  reviser: "Reviser",
};

function blankAgents(): Record<AgentKey, AgentState> {
  return {
    researcher: { id: "researcher", label: AGENT_LABEL.researcher, text: "", status: "idle" },
    writer: { id: "writer", label: AGENT_LABEL.writer, text: "", status: "idle" },
    critic: { id: "critic", label: AGENT_LABEL.critic, text: "", status: "idle" },
    reviser: { id: "reviser", label: AGENT_LABEL.reviser, text: "", status: "idle" },
  };
}

export default function App() {
  const { settings, brief, setBrief } = useDesk();
  const [meta, setMeta] = useState<MetaInfo | null>(null);
  const [agents, setAgents] = useState<Record<AgentKey, AgentState>>(blankAgents());
  const [final, setFinal] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [abortCtl, setAbortCtl] = useState<AbortController | null>(null);

  useEffect(() => {
    api.meta().then(setMeta).catch(() => setMeta(null));
  }, []);

  const applyPreset = useCallback(
    (id: string) => {
      const p = meta?.presets.find((x) => x.id === id);
      if (!p) return;
      setBrief({ tone: p.tone, audience: p.audience, length: p.length });
    },
    [meta, setBrief]
  );

  const start = useCallback(async () => {
    if (!brief.topic.trim()) {
      setError("Topic is required — describe what the panel should produce.");
      return;
    }
    if (!settings.apiKey) {
      setError("Paste your MiMo API key in Settings before running the panel.");
      setShowSettings(true);
      return;
    }
    setError(null);
    setAgents(blankAgents());
    setFinal("");
    setRunning(true);
    const ctl = new AbortController();
    setAbortCtl(ctl);

    try {
      const stream = await api.runDesk({
        brief,
        model: settings.model,
        apiKey: settings.apiKey,
        baseUrl: settings.baseUrl,
      });

      for await (const frame of stream) {
        if (ctl.signal.aborted) break;
        if (frame.event === "agent_start") {
          const a = (frame.data as { agent: AgentKey }).agent;
          setAgents((prev) => ({
            ...prev,
            [a]: { ...prev[a], status: "running", text: "" },
          }));
        } else if (frame.event === "agent_token") {
          const { agent, delta } = frame.data as { agent: AgentKey; delta: string };
          setAgents((prev) => ({
            ...prev,
            [agent]: { ...prev[agent], text: prev[agent].text + (delta ?? "") },
          }));
        } else if (frame.event === "agent_done") {
          const { agent, text } = frame.data as { agent: AgentKey; text: string };
          setAgents((prev) => ({
            ...prev,
            [agent]: { ...prev[agent], status: "done", text },
          }));
        } else if (frame.event === "error") {
          const { agent, message } = frame.data as { agent?: AgentKey; message?: string };
          if (agent) {
            setAgents((prev) => ({
              ...prev,
              [agent]: { ...prev[agent], status: "error" },
            }));
          }
          setError(message ?? "unknown error");
        } else if (frame.event === "run_done") {
          const f = (frame.data as { final?: string }).final ?? "";
          setFinal(f);
        }
      }
    } catch (exc) {
      setError(exc instanceof Error ? exc.message : String(exc));
    } finally {
      setRunning(false);
      setAbortCtl(null);
    }
  }, [brief, settings.apiKey, settings.baseUrl, settings.model]);

  function stop() {
    abortCtl?.abort();
    setRunning(false);
  }

  function downloadFinal() {
    if (!final) return;
    const blob = new Blob([final], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const slug = brief.topic.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "mimodesk";
    a.download = `${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const orderedAgents = useMemo(() => AGENT_ORDER.map((k) => agents[k]), [agents]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-desk-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <Users className="size-6 text-desk-700" />
            <div>
              <h1 className="text-lg font-semibold">MimoDesk</h1>
              <p className="text-xs text-desk-500">
                A panel of MiMo agents — Researcher · Writer · Critic · Reviser.
              </p>
            </div>
            <span className="pill ml-3">
              <Sparkles className="size-3" /> Powered by Xiaomi MiMo
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <a
              href="https://github.com/Dimas22u/mimodesk"
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              <Github className="size-4" /> Source
            </a>
            <button className="btn-outline" onClick={() => setShowSettings(true)}>
              <SettingsIcon className="size-4" /> Settings
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 px-6 py-8 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-4">
          <div className="card p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-desk-600">
              Brief
            </h2>
            <p className="mt-1 text-xs text-desk-500">
              Describe the deliverable. The panel reads the brief, then each agent passes its work
              to the next.
            </p>

            <label className="mt-3 block">
              <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                Topic <span className="text-red-600">*</span>
              </span>
              <textarea
                className="input mt-1 h-20 resize-y"
                placeholder="e.g. Explain why 1M-token context unlocks new categories of LLM apps."
                value={brief.topic}
                onChange={(e) => setBrief({ topic: e.target.value })}
                disabled={running}
              />
            </label>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <label>
                <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                  Audience
                </span>
                <input
                  className="input mt-1"
                  value={brief.audience}
                  onChange={(e) => setBrief({ audience: e.target.value })}
                  disabled={running}
                />
              </label>
              <label>
                <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                  Tone
                </span>
                <input
                  className="input mt-1"
                  value={brief.tone}
                  onChange={(e) => setBrief({ tone: e.target.value })}
                  disabled={running}
                />
              </label>
            </div>

            <label className="mt-3 block">
              <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                Length / format
              </span>
              <input
                className="input mt-1"
                value={brief.length}
                onChange={(e) => setBrief({ length: e.target.value })}
                disabled={running}
                placeholder="e.g. ~1 200 words, 5 sections"
              />
            </label>

            <label className="mt-3 block">
              <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                Must include
              </span>
              <textarea
                className="input mt-1 h-16 resize-y"
                value={brief.constraints}
                onChange={(e) => setBrief({ constraints: e.target.value })}
                disabled={running}
                placeholder="Brand voice, statistics, references, taboo words…"
              />
            </label>

            <label className="mt-3 block">
              <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                Author notes
              </span>
              <textarea
                className="input mt-1 h-16 resize-y"
                value={brief.notes}
                onChange={(e) => setBrief({ notes: e.target.value })}
                disabled={running}
                placeholder="Anything the critic should weigh heavily."
              />
            </label>

            {meta?.presets && meta.presets.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                  Preset
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {meta.presets.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => applyPreset(p.id)}
                      disabled={running}
                      className="rounded-full border border-desk-200 bg-white px-2.5 py-1 text-xs text-desk-700 hover:border-desk-500 hover:bg-desk-50 disabled:opacity-50"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              {!running ? (
                <button className="btn-primary w-full" onClick={start}>
                  <Play className="size-4" /> Run panel
                </button>
              ) : (
                <button className="btn-outline w-full" onClick={stop}>
                  <Square className="size-4" /> Stop
                </button>
              )}
            </div>

            {error && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {error}
              </div>
            )}
          </div>
        </aside>

        <section className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {orderedAgents.map((a) => (
              <AgentColumn key={a.id} agent={a} />
            ))}
          </div>

          {final && (
            <div className="card p-5">
              <div className="flex items-center justify-between border-b border-desk-100 pb-3">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-desk-700">
                  Final deliverable (post-revision)
                </h2>
                <button className="btn-outline" onClick={downloadFinal}>
                  <Download className="size-4" /> Download .md
                </button>
              </div>
              <div className="markdown-body mt-3">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{final}</ReactMarkdown>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-desk-200 bg-white py-3 text-center text-xs text-desk-500">
        MimoDesk · open-source · MIT · built for the{" "}
        <a className="underline" href="https://100t.xiaomimimo.com/" target="_blank" rel="noreferrer">
          MiMo 100T Creator Incentive program
        </a>
      </footer>

      <SettingsDialog open={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
