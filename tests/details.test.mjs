import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize } from "../web/diagnose.mjs";
import { collectDetails, category, formatted } from "../web/details.mjs";
import { reader } from "../web/source.mjs";
import { excerpts, translator } from "../web/recovery.mjs";

const text = (text) => ({ type: "text", text });
const records = [
  ["turn/start", { turn: 1 }],
  ["user/message", { content: [text("previous")] }],
  ["turn/start", { turn: 2 }],
  [
    "developer/message",
    { message: { content: [text("developer instruction")] } },
  ],
  ["system/message", { message: { content: [text("system instruction")] } }],
  [
    "user/message",
    { source: { kind: "context" }, content: [text("injected context")] },
  ],
  [
    "user/message",
    {
      source: { kind: "user" },
      content: [text("## system instruction quoted by user")],
    },
  ],
  [
    "tool/call",
    { name: "bash", callId: "one", arguments: '{"cmd":"echo example"}' },
  ],
  [
    "tool/call",
    { name: "read", callId: "two", arguments: { path: "sample.md" } },
  ],
  [
    "tool/result",
    {
      message: { source: { callId: "two" }, content: [text("read response")] },
    },
  ],
  [
    "tool/result",
    { message: { toolCallId: "one", content: "command error", isError: true } },
  ],
  [
    "assistant/message",
    {
      message: {
        content: [
          { type: "reasoning", text: "private" },
          { type: "tool-call" },
          { type: "image", attachment: { attachmentId: "image" } },
          text("**response**"),
        ],
      },
    },
  ],
  ["tool/call", { name: "search", callId: "three", arguments: "example" }],
].map(([type, data], i) => ({
  type: "event",
  event: { seq: i + 1, time: 1000, type, data },
}));

test("Use the host role and source, not prompt text. Keep context out of opt-in requests", () => {
  const { rows } = summarize(records);
  assert.deepEqual(
    rows.filter((r) => category(r) === "system").map((r) => r.seq),
    [6, 5, 4],
  );
  assert.deepEqual(
    rows.filter((r) => category(r) === "input").map((r) => r.seq),
    [7],
  );
  const details = collectDetails(records, rows);
  assert.equal(details.get(4).content[0].text, "developer instruction");
  assert.equal(details.has(2), false);
  const request = excerpts(records, 2, translator("en"));
  assert.match(request, /quoted by user/);
  assert.doesNotMatch(
    request,
    /previous|injected context|developer instruction/,
  );
});
test("Out-of-order tool returns share their call's details even at identical timestamps", () => {
  const { rows } = summarize(records);
  const details = collectDetails(records, rows);
  assert.equal(details.get(8), details.get(11));
  assert.equal(details.get(9), details.get(10));
  assert.equal(details.get(8).result[0].text, "command error");
  assert.equal(details.get(9).result[0].text, "read response");
  assert.equal(formatted(details.get(8).args), '{\n  "cmd": "echo example"\n}');
  assert.equal(formatted(details.get(9).args), '{\n  "path": "sample.md"\n}');
  assert.equal(details.get(13).result, undefined);
  assert.deepEqual(
    details.get(12).content.map((b) => b.type),
    ["image", "text"],
  );
  assert.doesNotMatch(
    JSON.stringify(rows),
    /example|command error|response|private/,
  );
});
test("Only the drawer receives details. Live output can change without a new event", async (t) => {
  let reads = 0;
  t.mock.method(globalThis, "fetch", async (_, options) => {
    reads++;
    const { rpcId } = JSON.parse(options.body);
    return {
      ok: true,
      json: async () => ({
        rpcId,
        type: "server-response",
        result: { ok: true, value: { records } },
      }),
    };
  });
  const values = {
    codexhostToolOutput: { three: "partial output", other: "irrelevant" },
  };
  const projection = { asOfSeq: records.length, values };
  const read = reader("session");
  const data = await read(true, undefined, false, projection);
  assert.equal(data.details.get(13).id, "three");
  assert.deepEqual([...data.live], [["three", "partial output"]]);
  values.codexhostToolOutput.three = "continued";
  const changed = await read(true, undefined, false, projection);
  assert.equal(changed.live.get("three"), "continued");
  assert.equal(reads, 1);
  const compact = await reader("session", true)(
    true,
    undefined,
    false,
    projection,
  );
  assert.equal(compact.details, undefined);
  assert.equal(compact.live, undefined);
  assert.doesNotMatch(JSON.stringify(compact), /sample.md|response|continued/);
  values.title = "AI 勿读";
  await assert.rejects(read(true, undefined, true, projection), /restricted/);
  assert.equal(reads, 2);
});
