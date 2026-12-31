import test from "node:test";
import assert from "node:assert/strict";
import { streamAnswer } from "../src/api.js";

function simulate(t, data) {
  const bytes = new TextEncoder().encode(data);
  t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
            controller.close();
          },
        }),
      ),
  );
}

test("reassembles source and Unicode frames split at every byte", async (t) => {
  simulate(
    t,
    'event: sources\ndata: ["a.md"]\n\nevent: delta\ndata: "°C"\n\nevent: done\ndata: null\n\n',
  );
  const events = [];
  await streamAnswer("test", undefined, (...event) => events.push(event));
  assert.deepEqual(events, [
    ["sources", ["a.md"]],
    ["delta", "°C"],
  ]);
});

test("requires terminal event", async (t) => {
  simulate(t, 'event: delta\ndata: "partial"\n\n');
  await assert.rejects(
    streamAnswer("test", undefined, () => {}),
    /before/,
  );
});

test("reports provider errors", async (t) => {
  simulate(t, 'event: error\ndata: "limit"\n\n');
  await assert.rejects(
    streamAnswer("test", undefined, () => {}),
    /limit/,
  );
});
