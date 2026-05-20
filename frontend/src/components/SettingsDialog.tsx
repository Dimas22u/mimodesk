import { useEffect, useState } from "react";
import { X, RefreshCcw, Save } from "lucide-react";
import { useDesk } from "../lib/store";
import { api } from "../lib/api";
import type { MetaInfo } from "../lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({ open, onClose }: Props) {
  const { settings, setSettings, reset } = useDesk();
  const [meta, setMeta] = useState<MetaInfo | null>(null);
  const [draft, setDraft] = useState(settings);

  useEffect(() => {
    if (!open) return;
    setDraft(settings);
    api.meta().then(setMeta).catch(() => setMeta(null));
  }, [open, settings]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-desk-900/40 p-4">
      <div className="card w-full max-w-xl p-5">
        <div className="flex items-center justify-between border-b border-desk-100 pb-3">
          <h2 className="text-lg font-semibold">MimoDesk · Settings</h2>
          <button className="btn-ghost" onClick={onClose} aria-label="close">
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
              MiMo API key (browser-only)
            </span>
            <input
              type="password"
              className="input mt-1"
              placeholder="sk-..."
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                Base URL
              </span>
              <input
                className="input mt-1"
                value={draft.baseUrl}
                onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              />
            </label>
            <label>
              <span className="text-xs font-semibold uppercase tracking-wide text-desk-600">
                Model
              </span>
              <select
                className="input mt-1"
                value={draft.model}
                onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              >
                {(meta?.models ?? [{ id: draft.model, label: draft.model }]).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-desk-100 pt-3">
          <button
            className="btn-ghost"
            onClick={() => {
              reset();
              setDraft({ ...settings });
              onClose();
            }}
          >
            <RefreshCcw className="size-4" /> Reset
          </button>
          <div className="flex gap-2">
            <button className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn-primary"
              onClick={() => {
                setSettings(draft);
                onClose();
              }}
            >
              <Save className="size-4" /> Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
