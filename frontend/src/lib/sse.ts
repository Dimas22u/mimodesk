export interface SseFrame {
  event: string;
  data: unknown;
}

export async function* parseSse(response: Response): AsyncGenerator<SseFrame> {
  if (!response.body) throw new Error("no response body for sse");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let split: number;
    while ((split = buffer.indexOf("\n\n")) !== -1) {
      const raw = buffer.slice(0, split);
      buffer = buffer.slice(split + 2);
      const lines = raw.split("\n");
      let event = "message";
      const dataLines: string[] = [];
      for (const line of lines) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
      }
      if (!dataLines.length) continue;
      const dataRaw = dataLines.join("\n");
      let data: unknown = dataRaw;
      try {
        data = JSON.parse(dataRaw);
      } catch {
        // keep raw
      }
      yield { event, data };
    }
  }
}
