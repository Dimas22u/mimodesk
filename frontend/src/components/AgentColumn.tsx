import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Loader2, Check, AlertTriangle, Circle } from "lucide-react";
import type { AgentState } from "../lib/types";

const COLORS: Record<string, string> = {
  researcher: "border-l-agent-researcher",
  writer: "border-l-agent-writer",
  critic: "border-l-agent-critic",
  reviser: "border-l-agent-reviser",
};

const ICON: Record<AgentState["status"], JSX.Element> = {
  idle: <Circle className="size-4 text-desk-400" />,
  running: <Loader2 className="size-4 animate-spin text-desk-600" />,
  done: <Check className="size-4 text-emerald-600" />,
  error: <AlertTriangle className="size-4 text-red-600" />,
};

export function AgentColumn({ agent }: { agent: AgentState }) {
  return (
    <div className={`card border-l-4 ${COLORS[agent.id] ?? ""} p-4 h-full overflow-y-auto`}>
      <div className="flex items-center justify-between border-b border-desk-100 pb-2">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-desk-700">
            {agent.label}
          </h3>
          <p className="text-[10px] uppercase tracking-wider text-desk-500">{agent.status}</p>
        </div>
        {ICON[agent.status]}
      </div>
      <div className="markdown-body mt-3 min-h-[60px]">
        {agent.text ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{agent.text}</ReactMarkdown>
        ) : (
          <p className="text-xs italic text-desk-400">
            {agent.status === "running" ? "Streaming…" : "Waiting for upstream agent."}
          </p>
        )}
      </div>
    </div>
  );
}
