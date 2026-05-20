export interface ModelInfo {
  id: string;
  label: string;
}

export interface AgentInfo {
  id: string;
  label: string;
  role: string;
}

export interface PresetInfo {
  id: string;
  label: string;
  tone: string;
  audience: string;
  length: string;
}

export interface MetaInfo {
  models: ModelInfo[];
  agents: AgentInfo[];
  presets: PresetInfo[];
  defaults: { model: string; fast_model: string };
  limits: { max_brief_chars: number; max_draft_chars: number };
}

export type AgentKey = "researcher" | "writer" | "critic" | "reviser";

export interface AgentState {
  id: AgentKey;
  label: string;
  text: string;
  status: "idle" | "running" | "done" | "error";
}

export interface Brief {
  topic: string;
  audience: string;
  tone: string;
  length: string;
  constraints: string;
  notes: string;
}
