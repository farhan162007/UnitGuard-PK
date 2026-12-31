export async function postAPI(endpoint, data) {
  const response = await fetch(`/api${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const output = await response.json().catch(() => null);

  if (!response.ok || output === null) {
    throw new Error(
      output?.detail && typeof output.detail === "string"
        ? output.detail
        : `Server unavailable or invalid response (${response.status}). Please try again.`,
    );
  }

  return output;
}

// POST allows a validated question body. Network reads may split UTF-8 or SSE frames.
export async function streamAnswer(question, signal, onEvent) {
  const response = await fetch("/api/rag/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    signal,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      typeof error?.detail === "string"
        ? error.detail
        : `Assistant unavailable (${response.status}). Please try again.`,
    );
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw new Error("Connection ended before the answer was complete.");
      pending = (pending + value).replaceAll("\r\n", "\n");
      const frames = pending.split("\n\n");
      pending = frames.pop();
      for (const frame of frames) {
        const [event, data] = frame.split("\n");
        const kind = event.slice(7);
        const payload = JSON.parse(data.slice(6));
        if (kind === "error") throw new Error(payload);
        if (kind === "done") return;
        if (kind === "delta" && typeof payload === "string") onEvent(kind, payload);
        else if (
          kind === "sources" &&
          Array.isArray(payload) &&
          payload.every((source) => typeof source === "string")
        )
          onEvent(kind, payload);
        else throw new Error("Unexpected assistant response.");
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
