import { test } from "node:test";
import assert from "node:assert/strict";
import {
  catalogPages,
  combine,
  enrich,
  selectRows,
  compareRows,
} from "../web/catalog.mjs";
const item = (sessionId, values = {}, extra = {}) => ({
  sessionId,
  updatedAt: 1200,
  cwd: "/demo/a",
  running: false,
  projections: {
    values: {
      title: "Test item",
      harnessIdentity: { name: "Codex" },
      ...values,
    },
  },
  ...extra,
});
test("Every page is read, newest copy wins, and hidden sessions cannot reappear from the tree", async () => {
  const pages = await catalogPages(async (_, args) =>
    args.cursor
      ? {
          items: [
            item("a", {}, { updatedAt: 1000 }),
            item("b", {}, { blank: true }),
            item("c", { sessionListMetadata: { showInSidebar: false } }),
          ],
          archivedSessionIds: ["gone"],
        }
      : { items: [item("a"), item("gone")], nextCursor: "next" },
  );
  const rows = combine(pages, [{ threadId: "b", state: "busy" }], {
    nodes: { c: { status: "running" } },
  });
  assert.deepEqual(
    rows.map((r) => [r.id, r.updated]),
    [["a", 1200]],
  );
});
test("Repeating cursors do not publish incomplete counts", async () => {
  await assert.rejects(
    catalogPages(async () => ({ items: [], nextCursor: "first" })),
    /cursor/,
  );
});
test("Tree-only live children and explicit flags take precedence. Idle does not mean completed.", async () => {
  const pages = await catalogPages(async () => ({
    items: [
      item("idle"),
      item("wait", { activeFlags: ["waitingOnApproval"] }, { running: true }),
      item("bad", { nativeConnection: { state: "disconnected" } }),
    ],
  }));
  const rows = combine(pages, [], {
    nodes: {
      child: { status: "running", harnessId: "other" },
      old: { status: "waiting", archived: true },
    },
    parents: { child: "wait" },
  }).sort(compareRows);
  assert.deepEqual(
    rows.map((r) => r.status),
    ["approval", "disconnected", "running", "idle"],
  );
  assert.equal(rows[2].child, true);
});
test("Do not infer elapsed time from session updates or previous turns. Filters intersect.", async () => {
  const pages = await catalogPages(async () => ({
    items: [item("x", {}, { running: true }), item("y", {}, { running: true })],
  }));
  const rows = combine(pages, [], null);
  enrich(rows[0], {
    codexhostTurnTimes: {
      2: { start: 5000, end: null },
      1: { start: 1, end: 4000 },
    },
    codexhostThreadProgress: { stage: "sleeping", turnId: "old" },
    codexhostActiveTurnId: "live",
  });
  enrich(rows[1], { codexhostTurnTimes: { 1: { start: 1, end: 4000 } } });
  const query = {
    group: "running",
    minutes: 5,
    agent: "Codex",
    cwd: "/demo/a",
    query: "test",
  };
  assert.equal(rows[0].status, "running");
  assert.deepEqual(
    selectRows(rows, query, 305000).map((r) => r.id),
    ["x"],
  );
  assert.equal(
    selectRows(rows, { ...query, agent: "Claude" }, 305000).length,
    0,
  );
  assert.equal(selectRows(rows, query, 304999).length, 0);
});
