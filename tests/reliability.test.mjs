import { test } from "node:test";
import assert from "node:assert/strict";
import * as alerts from "../web/alerts.mjs";
import { combine, enrich, catalogPages } from "../web/catalog.mjs";
import { createFeed } from "../web/feed.mjs";

test("Disconnect needs a sustained live outage, not a historical or recovered link", () => {
  const next = alerts.incidents();
  const row = { id: "a", active: true, status: "reconnecting", turn: "one" };
  assert.equal(next([row], 1000).length, 0);
  assert.equal(next([{ ...row, status: "disconnected" }], 30000).length, 0);
  assert.equal(next([row], 31000)[0]?.code, "linkDown");
  assert.equal(next([{ ...row, active: false }], 65000).length, 0);
  assert.equal(next([row], 95000).length, 0);
  const [r] = combine(
    {
      items: new Map([
        [
          "a",
          {
            running: true,
            projections: {
              values: { nativeConnection: { state: "disconnected" } },
            },
          },
        ],
      ]),
      excluded: new Set(),
    },
    [],
    null,
  );
  enrich(r, { nativeConnection: { state: "connected" } });
  assert.equal(r.status, "running");
});
test("Failed initial settings load can recover, without assuming permission to scan", async (t) => {
  const original = globalThis.document;
  globalThis.document = {
    hidden: false,
    addEventListener() {},
    removeEventListener() {},
  };

  let attempts = 0;
  const feed = createFeed({
    signal: new AbortController().signal,
    storage: {
      onChange: () => () => {},
      get: async () => {
        if (!attempts++) throw Error("offline");
        return { alerts: false };
      },
    },
  });
  t.after(() => {
    feed.dispose();
    globalThis.document = original;
  });
  await new Promise((r) => setImmediate(r));
  let state;
  const stop = feed.subscribe((s) => {
    state = s;
  });
  assert.equal(state.health, "settingsError");
  feed.refresh();
  await new Promise((r) => setImmediate(r));
  assert.equal(state.health, "disabled");
  stop();
});
test("Only successful delivery counts. Suppress concurrent or repeated sends", async () => {
  const entry = { id: "a", code: "retryLoop" };
  const bridge = {
    getState: async () => ({ enabled: true, permission: "granted" }),
    send: async () => false,
  };
  const send = () =>
    alerts.deliver(
      bridge,
      entry,
      (k) => k,
      () => true,
    );
  await send();
  assert.equal(Boolean(entry.sent), false);
  let accepted = 0;
  bridge.send = async () => {
    accepted++;
    return true;
  };
  await Promise.all([send(), send()]);
  await send();
  assert.equal(accepted, 1);
  assert.equal(entry.sent, true);
});
test("A light scan stops after finding all live sessions and follows pagination for older ones", async () => {
  const request = async (_, arg) =>
    arg.cursor
      ? { items: [{ sessionId: "b", running: true }] }
      : { items: [{ sessionId: "a" }], nextCursor: "2" };
  assert.equal(
    (await catalogPages(request, undefined, new Set(["a"]))).items.size,
    1,
  );
  assert.equal(
    (await catalogPages(request, undefined, new Set(["b"]))).items.size,
    2,
  );
  assert.equal((await catalogPages(request)).items.size, 2);
});
import { summarize, diagnose } from "../web/diagnose.mjs";
import { advice, progressTracker } from "../web/progress.mjs";
const ev = (type, time, data = {}) => ({ event: { type, time, data } });
const start = ev("turn/start", 2000, { turn: 2 });
const retries = summarize([
  start,
  ev("llm/retry", 3000),
  ev("llm/retry", 4000),
  ev("llm/retry", 5000),
]);
test("Newer reply progress ends a retry episode before the next saved event", () => {
  const v = {
    codexhostActiveTurnId: "new",
    codexhostThreadProgress: {
      turnId: "new",
      stage: "replyStarted",
      atMs: 6000,
    },
  };
  const d = progressTracker()(diagnose(retries, v, true), retries, v, 7000);
  assert.equal(d.state, "replyStarted");
  assert.notEqual(advice(d, false, 7000), "retryLoop");
});
test("A moving output window advances the clock, repeated identical content does not", () => {
  const update = progressTracker();
  const s = summarize([
    start,
    ev("tool/call", 2300, { name: "bash", callId: "a" }),
  ]);
  const read = (str, when) =>
    update(diagnose(s, {}, true), s, { codexhostToolOutput: { a: str } }, when);
  read("abc", 3000);
  assert.equal(read("bcd", 6000).last, 6000);
  assert.equal(read("bcd", 9000).last, 6000);
});
test("Missing turn times do not carry a stale wait or previous turn duration into the current run", () => {
  const r = { active: true, group: "running", status: "running" };
  const values = {
    codexhostTurnTimes: { 1: { start: 1000, end: null } },
    codexhostThreadProgress: { stage: "awaitingInput" },
  };
  enrich(r, values);
  assert.equal(r.status, "running");
  const d = progressTracker()(diagnose(retries, values, true), retries, values);
  alerts.inspectStatus(r, d, 6000);
  assert.equal(r.status, "retryLoop");
  assert.equal(r.started, 2000);
});
test("Newer turn metadata suppresses stale history, even if prior start time is missing", () => {
  const v = { codexhostTurnTimes: { 3: { start: 6000 } } };
  assert.equal(diagnose(retries, v, true).state, "syncing");
});
test("Acknowledgements survive refresh only for the matching incident and contain no title", () => {
  let stored;
  const store = alerts.receipts({
    getItem: () => stored,
    setItem: (_, value) => {
      stored = value;
    },
  });
  const row = { id: "one", turn: 2, status: "retryLoop", title: "secret" };
  const [entry] = alerts.incidents(store)([row]);
  entry.dismissed = true;
  store.save(entry);
  assert.ok(!stored.includes("secret"));
  const restored = alerts.incidents(store);
  assert.equal(restored([row]).length, 0);
  assert.equal(restored([{ ...row, turn: 3 }]).length, 1);
  assert.equal(alerts.incidents(store)([row]).length, 1);
});
