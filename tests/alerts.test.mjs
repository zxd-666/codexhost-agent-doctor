import { test } from "node:test";
import assert from "node:assert/strict";
import { incidents, inspectStatus, sendBanner } from "../web/alerts.mjs";
import { labels } from "../web/labels.mjs";
import { combine, enrich } from "../web/catalog.mjs";
const sample = (state, age, extra = {}) => {
  const row = { id: "a", turn: "t", status: "running", group: "running" };
  inspectStatus(
    row,
    { state, active: true, last: 10000, tools: [], ...extra },
    10000 + age,
  );
  return row;
};
test("Silence needs two samples. Sleeping, fresh progress and completed turns cancel it.", () => {
  for (const [state, tools, limit, key] of [
    ["running", [], 90000, "noProgress"],
    ["waitingTool", ["tool"], 180000, "longTool"],
    ["waitingTool", ["shell"], 600000, "longShell"],
  ]) {
    const next = incidents();
    const old = () => [sample(state, limit, { tools })];
    assert.deepEqual(next([sample(state, limit - 1, { tools })]), []);
    assert.deepEqual(next(old()), []);
    assert.equal(next(old())[0].code, key);
    assert.deepEqual(next([sample(state, 1, { tools })]), []);
    assert.deepEqual(next(old()), []);
    assert.deepEqual(next([sample("sleeping", limit + 5)]), []);
    assert.deepEqual(
      next([sample(state, limit, { tools, active: false })]),
      [],
    );
  }
});
test("Acknowledgement survives missing observations and clears on recovery or next turn", () => {
  const next = incidents();
  const repeat = () => sample("retrying", 1, { consecutiveRetries: 3 });
  assert.deepEqual(
    next([sample("retrying", 1, { consecutiveRetries: 2 })]),
    [],
  );
  const [first] = next([repeat()]);
  assert.equal(first.code, "retryLoop");
  first.dismissed = true;
  assert.deepEqual(next([{ ...repeat(), incomplete: true }]), []);
  assert.deepEqual(next([repeat()]), []);
  assert.equal(next([{ ...repeat(), turn: "two" }]).length, 1);
  next([]);
  assert.equal(next([repeat()]).length, 1);
  assert.deepEqual(next([{ ...repeat(), restricted: true }]), []);
});
test("Explicitly marked alternative titles suppress active history and reminders", () => {
  const [row] = combine(
    {
      items: new Map([
        ["a", { running: true, projections: { values: { title: "Alias" } } }],
      ]),
      excluded: new Set(),
    },
    [{ threadId: "a", title: "AI 勿读" }],
    { nodes: { a: { status: "waiting" } } },
  );
  assert.equal(row.restricted, true);
  assert.deepEqual(incidents()([row]), []);
});
test("A second kind of pending action is shown even when the previous action was dismissed", () => {
  const next = incidents();
  next([sample("approval", 1)])[0].dismissed = true;
  assert.equal(next([sample("question", 1)])[0]?.code, "answer");
});
test("New pending questions are independent, even in one turn", () => {
  const next = incidents();
  const prompt = (callId) => {
    const row = { id: "a", turn: "t", status: "waiting", group: "waiting" };
    enrich(row, {
      userQuestions: { active: [{ callId, questions: [{ id: "pick" }] }] },
    });
    return [row];
  };
  const [first] = next(prompt("1"));
  first.dismissed = true;
  assert.deepEqual(next(prompt("1")), []);
  assert.equal(next(prompt("2"))[0].code, "answer");
});
test("Local banner respects permissions, host delivery and late recovery. Payload omits private titles.", async () => {
  let state = { enabled: true, permission: "granted", mode: "both" },
    sent = [];
  const bridge = {
    getState: async () => state,
    send: async (message) => {
      sent.push(message);
      return true;
    },
  };
  const attempt = (code = "retryLoop", current = true) =>
    sendBanner(
      bridge,
      { code, id: "abc", title: "private title" },
      labels("zh-CN"),
      () => current,
    );
  for (const code of ["waiting", "approval", "answer"])
    assert.equal(await attempt(code), false);
  assert.equal(await attempt("retryLoop", false), false);
  for (const option of [
    { enabled: false },
    { mode: "badge" },
    { permission: "denied" },
    { permission: "prompt" },
  ]) {
    const original = state;
    state = { ...original, ...option };
    assert.equal(await attempt(), false);
    state = original;
  }
  assert.deepEqual(sent, []);
  assert.equal(await attempt(), true);
  assert.equal(sent[0].sessionId, "abc");
  assert.doesNotMatch(JSON.stringify(sent), /private title/);
  assert.match(sent[0].body, /重试/);
});
