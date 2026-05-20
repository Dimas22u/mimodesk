import type { Brief, MetaInfo } from "./types";
import { parseSse } from "./sse";

const API_BASE = (import.meta.env.VITE_API_BASE ?? "").replace(/\/$/, "");
const url = (p: string) => `${API_BASE}${p}`;

export const api = {
  async meta(): Promise<MetaInfo> {
    const res = await fetch(url("/api/meta/info"));
    if (!res.ok) throw new Error(`meta failed: ${res.status}`);
    return res.json();
  },

  async runDesk(body: {
    brief: Brief;
    model?: string;
    apiKey?: string;
    baseUrl?: string;
  }) {
    const res = await fetch(url("/api/desk/run"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        brief: body.brief,
        model: body.model,
        api_key: body.apiKey,
        base_url: body.baseUrl,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`run failed (${res.status}): ${text}`);
    }
    return parseSse(res);
  },
};
