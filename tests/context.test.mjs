import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { extract, readContext } from "../backend/index.mjs";
import { mergeContext, nativeContext } from "../web/context.mjs";
import { reader } from "../web/source.mjs";

const sessionId = "11111111-2222-3333-4444-555555555555";
const turnId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
const params = { sessionId, start: 2000 };
const event = (type, payload, at = 2000) => ({
  timestamp: new Date(at).toISOString(),
  type,
  payload,
});
const start = (turn_id, second) =>
  event(
    "event_msg",
    { type: "task_started", turn_id, started_at: second },
    second * 1000,
  );
const message = (role, ...parts) =>
  event("response_item", {
    type: "message",
    role,
    content: parts.map((text) => ({ type: "input_text", text })),
  });
const rule = (text) =>
  "# AGENTS.md instructions for /workspace\n\n<INSTRUCTIONS>\n" +
  text +
  "\n</INSTRUCTIONS>";
const log = [
  event(
    "session_meta",
    { id: sessionId, base_instructions: { text: "base" } },
    1000,
  ),
  start("old", 1),
  message("developer", "base"),
  message("developer", "startup"),
  message(
    "user",
    rule("project"),
    "<environment_context>macOS</environment_context>",
  ),
  message("user", "old request"),
  message("developer", "unrelated"),
  start(turnId, 2),
  event("turn_context", {
    turn_id: turnId,
    model: "local",
    cwd: "/workspace",
    private: "unknown",
  }),
  message("user", "current request"),
  message("user", rule("copied")),
  message("developer", "added"),
  message("developer", "<command_sessions>first</command_sessions>"),
  message("developer", "<command_sessions>last</command_sessions>"),
  message("assistant", "assistant reply"),
  event("response_item", { type: "reasoning", summary: "never" }),
  event("response_item", {
    type: "function_call_output",
    output: "private result",
  }),
  message(
    "user",
    rule(
      "These AGENTS.md instructions replace all previously provided AGENTS.md instructions.\nupdated",
    ),
  ),
  event("event_msg", { type: "task_complete", turn_id: turnId }),
  message("developer", "after completion"),
];

test("Separate initial records from this turn, preserve real rule updates, exclude other content", async () => {
  const result = await extract(log, params);
  assert.equal(result.status, "ok");
  assert.deepEqual(
    result.entries.filter((e) => e.initial).map((e) => e.kind),
    [
      "baseInstructions",
      "developer",
      "developer",
      "projectRules",
      "environment",
    ],
  );
  const raw = JSON.stringify(result.entries);
  assert.match(raw, /updated/);
  assert.match(raw, /added/);
  assert.match(raw, /local/);
  assert.doesNotMatch(
    raw,
    /unknown|unrelated|copied|after completion|assistant reply|never|private result|request/,
  );
  assert.equal(result.entries.at(-1).beforeInput, false);
});
test("Compaction repeats are omitted but configuration changes keep their time", async () => {
  const original = log.find((e) => e.type === "turn_context");
  const changed = event(
    "turn_context",
    { turn_id: turnId, model: "changed" },
    2500,
  );
  const records = [
    ...log.slice(0, -2),
    original,
    changed,
    changed,
    ...log.slice(-2),
  ];
  const result = await extract(records, params);
  const configs = result.entries.filter((e) => e.kind === "turnContext");
  assert.deepEqual(
    configs.map((e) => [e.at, e.beforeInput]),
    [
      [2000, true],
      [2500, false],
    ],
  );
  const { rows } = mergeContext(
    {
      rows: [
        { kind: "input", at: 2000 },
        { kind: "start", at: 2000 },
      ],
    },
    new Map(),
    result,
  );
  assert.ok(
    rows.findIndex((r) => r.at === 2500) <
      rows.findIndex((r) => r.kind === "input"),
  );
});
test("Wrong session, ambiguous time and mismatched native IDs return no context", async () => {
  for (const [records, p] of [
    [log, { ...params, sessionId: "other" }],
    [log, { ...params, start: 3000 }],
    [log, { ...params, turnId: "missing" }],
    [[...log, start("second", 2)], params],
  ]) {
    const result = await extract(records, p);
    assert.deepEqual(result.entries, []);
  }
  assert.equal(
    (await extract([...log, start("second", 2)], { ...params, turnId })).status,
    "ok",
  );
});
test("Use the indexed file only, refusing restricted, archived, invalid or unrelated paths", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "doctor-context-"));
  const db = new DatabaseSync(join(dir, "state_5.sqlite"));
  t.after(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  db.exec(
    "CREATE TABLE threads (id TEXT, title TEXT, name TEXT, archived INTEGER, rollout_path TEXT)",
  );
  const day = join(dir, "sessions", "2026", "12", "25");
  mkdirSync(day, { recursive: true });
  const path = join(day, "rollout-2026-12-25T00-00-00-" + sessionId + ".jsonl");
  writeFileSync(
    path,
    log.map((e) => JSON.stringify(e)).join("\n") + '\n{"dangling":',
  );
  db.prepare("INSERT INTO threads VALUES (?, 'sample', null,0,?)").run(
    sessionId,
    path,
  );
  assert.equal((await readContext(params, dir)).status, "ok");
  const large = "x".repeat(1100000);
  const records = log.map((e) =>
    e.payload.content?.[0].text === "old request"
      ? event("response_item", {
          type: "message",
          role: "user",
          content: [{ type: "input_image", image_url: large }],
        })
      : e,
  );
  writeFileSync(path, records.map((e) => JSON.stringify(e)).join("\n"));
  const withImage = await readContext(params, dir);
  assert.equal(withImage.status, "ok");
  assert.doesNotMatch(JSON.stringify(withImage.entries), /unrelated/);
  records.splice(-2, 0, message("developer", large));
  writeFileSync(path, records.map((e) => JSON.stringify(e)).join("\n"));
  assert.equal((await readContext(params, dir)).status, "partial");
  for (const input of [
    { ...params, path },
    { ...params, start: "2000" },
    { ...params, sessionId: "../other" },
  ])
    assert.equal((await readContext(input, dir)).status, "unavailable");
  for (const patch of [
    "title='AI勿读'",
    "title='sample',name='AI 勿读'",
    "name=null,archived=1",
    "archived=0,rollout_path='/tmp/not-a-session'",
  ]) {
    db.exec("UPDATE threads SET " + patch);
    assert.deepEqual((await readContext(params, dir)).entries, []);
  }
});
test("Keep the Host's order and state. Deduplicate base instructions and group status notices", async () => {
  const data = {
    rows: ["done", "output", "input", "start"].map((kind, seq) => ({
      seq,
      kind,
      at: 2000,
    })),
    state: "done",
    active: false,
  };
  const details = new Map();
  const merged = mergeContext(data, details, await extract(log, params));
  assert.equal(merged.rows[0].kind, "done");
  assert.deepEqual(
    merged.rows.filter((r) => !r.native),
    data.rows,
  );
  assert.equal(merged.rows.find((r) => r.native === "terminalNotice").count, 2);
  assert.equal(merged.rows.filter((r) => r.native === "developer").length, 2);
  assert.equal(merged.rows.at(-1).native, "baseInstructions");
  assert.equal(details.size, 0);
  assert.doesNotMatch(
    JSON.stringify(merged.rows),
    /workspace|updated|startup|added/,
  );
  const host = {
    rows: [
      { kind: "system", seq: 10 },
      { kind: "start", seq: 9 },
    ],
  };
  assert.equal(
    mergeContext(host, new Map([[10, { content: [{ text: "added" }] }]]), {
      entries: [{ kind: "developer", text: "added", at: 2000 }],
    }).rows.length,
    2,
  );
});
test("Never invoke the native reader during scans, for unavailable timestamps or for other agents", async (t) => {
  let calls = 0;
  const invoke = async () => {
    calls++;
    throw Error("offline");
  };
  const values = {
    harnessIdentity: { id: "codex" },
    codexhostTurnTimes: { 1: { start: 2000 } },
  };
  const projection = { asOfSeq: 1, values };
  t.mock.method(globalThis, "fetch", async (_, options) => ({
    ok: true,
    json: async () => ({
      type: "server-response",
      rpcId: JSON.parse(options.body).rpcId,
      result: {
        ok: true,
        value: {
          records: [
            {
              type: "event",
              event: {
                type: "turn/start",
                seq: 1,
                time: 2000,
                data: { turn: 1 },
              },
            },
          ],
        },
      },
    }),
  }));
  await reader(sessionId, true, invoke)(true, undefined, false, projection);
  await reader(sessionId, false, invoke)(true, undefined, false, {
    ...projection,
    values: { ...values, harnessIdentity: { id: "pi" } },
  });
  assert.equal(
    (await nativeContext(invoke, sessionId, { turn: 1 }, {}, new Map()))
      .contextStatus,
    "unmatched",
  );
  assert.equal(calls, 0);
  const read = reader(sessionId, false, invoke);
  const missingTime = await read(true, undefined, false, {
    ...projection,
    values: { harnessIdentity: values.harnessIdentity },
  });
  assert.equal(missingTime.contextStatus, "unmatched");
  const data = await read(true, undefined, false, projection);
  assert.equal(data.contextStatus, "unavailable");
  assert.equal(data.rows[0].kind, "start");
  await read(true, undefined, false, projection);
  assert.equal(calls, 1);
});

test("Batch export only returns unambiguous turns and IPC-safe values", async () => {
  const batch = await extract(log, { sessionId, starts: [1000, 2000] });
  assert.deepEqual(JSON.parse(JSON.stringify(batch)), batch);
  assert.deepEqual(batch.matched, [1, 2]);
  assert.equal(
    batch.entries.filter((e) => e.kind === "baseInstructions").length,
    1,
  );
  assert.equal(batch.entries.find((e) => e.text === "startup").second, 1);
  assert.equal(batch.entries.find((e) => e.text === "added").second, 2);
  const ambiguous = await extract([...log, start("other", 2)], {
    sessionId,
    starts: [1000, 2000],
  });
  assert.deepEqual(ambiguous.matched, [1]);
  assert(!ambiguous.entries.some((e) => e.second === 2));
  const second = await extract(log, { sessionId, starts: [2000] });
  assert(!second.entries.some((e) => e.text === "startup"));
});
