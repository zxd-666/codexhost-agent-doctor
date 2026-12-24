import { test } from "node:test";
import assert from "node:assert/strict";
import { diagnose, summarize, duration } from "../web/diagnose.mjs";

const event = (type, data = {}, time = 1000) => ({
  event: { type, data, time },
});
const start = event("turn/start", { turn: 2 });
const end = (kind) => event("turn/end", { turn: 2, reason: { kind } }, 4500);
const call = (callId, name) =>
  event("tool/call", { name, callId, arguments: "secret" });
const result = (toolCallId, isError = false) =>
  event("tool/result", { message: { toolCallId, isError, content: "secret" } });
const view = (records, values = {}, running = true) =>
  diagnose(summarize(records), values, running);

test("Only the newest turn contributes. Parallel results match by ID. Never project free text.", () => {
  const d = view(
    [
      event("turn/start", { turn: 1 }),
      call(0, "search"),
      start,
      call("a", "bash"),
      call("b", "secret"),
      result("b", true),
      event("user/message", { content: "secret" }),
    ],
    { harnessIdentity: { id: "secret" } },
  );
  assert.deepEqual(d.tools, ["shell"]);
  assert.equal(d.calls, 2);
  assert.equal(d.errors, 1);
  assert.equal(d.rows[1].number, 2);
  assert.equal(d.state, "waitingTool");
  assert.doesNotMatch(JSON.stringify(d), /secret/);
});
test("Tool failure does not imply turn failure. Host turn boundaries win over replay clocks.", () => {
  const d = view(
    [start, call(1, "bash"), result(1, true), end("completed")],
    { codexhostTurnTimes: { 2: { start: 1200, end: 5400 } } },
    false,
  );
  assert.equal(d.state, "done");
  assert.equal(d.errors, 1);
  assert.equal(duration(d.finish - d.start), "00:00:04");
  assert.equal(duration(-1), "—");
  assert.equal(view([start, end("aborted")], {}, false).state, "aborted");
  assert.equal(view([start, end("error")], {}, false).state, "failed");
});
test("Retries are distinct from progress, unknown states never infer healthy or complete", () => {
  const d = view([
    start,
    event("llm/retry", {}, 5000),
    event("llm/retry-started", {}, 5200),
  ]);
  assert.equal(d.retries, 1);
  assert.equal(d.last, 1000);
  assert.equal(d.state, "retrying");
  assert.equal(d.connection, "unknown");
  assert.equal(view([start], {}, false).state, "unconfirmed");
  assert.equal(view([start, end("completed")]).state, "syncing");
  assert.equal(view([], {}, false).state, "empty");
});
test("Approval, user input and reconnection remain distinguishable", () => {
  const q = {
    userQuestions: { active: [{ questions: [{ id: "approval" }] }] },
  };
  assert.equal(view([start], q).state, "approval");
  const d = view([start], {
    userQuestions: { active: [{ id: "answer" }] },
    nativeConnection: { state: "reconnecting" },
  });
  assert.equal(d.state, "question");
  assert.equal(d.connection, "reconnecting");
  assert.equal(
    view([
      start,
      event("approval/asked", { id: "x" }),
      event("approval/decided", { id: "x" }),
    ]).state,
    "running",
  );
});
test("Only explicit error codes produce specific diagnoses", () => {
  for (const [code, expected] of [
    ["429", "limited"],
    ["401", "auth"],
    ["insufficient_quota", "quota"],
    ["other", "failed"],
  ]) {
    const data = {
      reason: { kind: "error", error: { code, message: "secret" } },
    };
    const d = view([start, event("turn/end", data)], {}, false);
    assert.equal(d.state, expected);
    assert.doesNotMatch(JSON.stringify(d), /secret/);
  }
});

import { progressTracker, advice } from "../web/progress.mjs";
test("Scheduled sleep uses this turn’s deadline, never an earlier turn’s activity", () => {
  const update = progressTracker();
  const s = summarize([start, call("a", "bash")]);
  const v = {
    codexhostActiveTurnId: "now",
    codexhostThreadProgress: {
      turnId: "now",
      stage: "sleeping",
      atMs: 4000,
      sleep: { startedAtMs: 4000, durationMs: 180000 },
    },
  };
  const d = update(diagnose(s, v, true), s, v, 150000);
  assert.equal(d.state, "sleeping");
  assert.equal(d.wake, 184000);
  assert.equal(advice(d, false, 150000), "planned");
  assert.equal(advice(d, false, 184000), "wakeDue");
  v.codexhostActiveTurnId = "next";
  const fresh = update(diagnose(s, v, true), s, v);
  assert.equal(fresh.state, "waitingTool");
  assert.equal(fresh.wake, null);
  assert.equal(fresh.last, 1000);
});
test("Only growing output from outstanding calls counts, never polling or a new turn", () => {
  const update = progressTracker();
  const s = summarize([start, call("secretId", "bash")]);
  const v = {
    codexhostActiveTurnId: "one",
    codexhostToolOutput: { secretId: "secret" },
  };
  const read = (now) => update(diagnose(s, v, true), s, v, now);
  assert.equal(read(2000).last, 1000);
  v.codexhostToolOutput.other = "secret";
  assert.equal(read(4000).last, 1000);
  v.codexhostToolOutput.secretId += " secret";
  const d = read(5000);
  assert.equal(d.last, 5000);
  assert.doesNotMatch(JSON.stringify(d), /secret/);
  assert.equal(read(8000).last, 5000);
  assert.equal(advice(d, false, 604999), null);
  assert.equal(advice(d, false, 605000), "longShell");
  v.codexhostActiveTurnId = "two";
  assert.equal(read(606000).last, 1000);
});
test("Input outranks a tool warning, newer host stages update the clock independent of history", () => {
  const s = summarize([start, call("a", "mcp_foo")]);
  const v = { codexhostThreadProgress: { stage: "awaitingInput", atMs: 2100 } };
  const update = progressTracker();
  const d = update(diagnose(s, v, true), s, v);
  assert.equal(advice(d, false, 200000), "respond");
  assert.equal(advice(d, true), "stale");
  assert.equal(d.last, 2100);
  assert.equal(advice(diagnose(s, {}, true), false, 181000), "longTool");
  const done = summarize([start, end("completed")]);
  assert.equal(update(diagnose(done, v, false), done, v).state, "done");
});
test("Retry sequences reset on progress, and do not override a lost connection", () => {
  const retry = event("llm/retry");
  const d = view([start, retry, retry, retry]);
  assert.equal(advice(d, false), "retryLoop");
  assert.equal(
    advice({ ...d, connection: "reconnecting" }, false),
    "connectionHint",
  );
  assert.equal(
    advice(view([start, retry, retry, call("id", "bash"), retry]), false),
    "retryWait",
  );
});

test("Missing completion time and equal replay timestamps do not establish a zero duration", () => {
  const records = [
    start,
    event("turn/end", { turn: 2, reason: { kind: "aborted" } }),
  ];
  assert.equal(
    view(
      records,
      { codexhostTurnTimes: { 2: { start: 1000, end: null } } },
      false,
    ).finish,
    null,
  );
  assert.equal(
    view(
      records,
      { codexhostTurnTimes: { 2: { start: 1000, end: 1000 } } },
      false,
    ).finish,
    1000,
  );
});
test("A finished tool's sampled output does not carry into the next attempt", () => {
  const update = progressTracker();
  const v = { codexhostActiveTurnId: "turn", codexhostToolOutput: { id: "x" } };
  const records = [start, call("id", "bash")];
  const sample = (now) => {
    const s = summarize(records);
    return update(diagnose(s, v, true), s, v, now);
  };
  sample(2000);
  v.codexhostToolOutput.id += "y";
  assert.equal(sample(3000).observed, 3000);
  records.push(result("id"), event("llm/retry"));
  assert.equal(sample(4000).observed, null);
});
