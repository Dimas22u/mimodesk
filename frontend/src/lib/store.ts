import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Brief } from "./types";

interface Settings {
  apiKey: string;
  baseUrl: string;
  model: string;
}

interface DeskStore {
  settings: Settings;
  brief: Brief;
  setSettings: (patch: Partial<Settings>) => void;
  setBrief: (patch: Partial<Brief>) => void;
  reset: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  apiKey: "",
  baseUrl: "https://api.xiaomimimo.com/v1",
  model: "mimo-v2.5-pro",
};

const DEFAULT_BRIEF: Brief = {
  topic: "",
  audience: "",
  tone: "",
  length: "",
  constraints: "",
  notes: "",
};

export const useDesk = create<DeskStore>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      brief: DEFAULT_BRIEF,
      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      setBrief: (patch) => set((s) => ({ brief: { ...s.brief, ...patch } })),
      reset: () => set({ settings: DEFAULT_SETTINGS, brief: DEFAULT_BRIEF }),
    }),
    { name: "mimodesk.state" }
  )
);
