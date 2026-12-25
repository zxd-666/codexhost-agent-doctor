import { test } from "node:test";
import assert from "node:assert/strict";
import { timelineRows, timelineFile } from "../web/export.mjs";
import { labels } from "../web/labels.mjs";

const t = labels("zh-CN");
const sessionId = "test-session";
const text = (text) => ({ type: "text", text });
function sample() {
  const events = [];
  function add(turn, type, time, data = {}) {
    events.push({
      type: "event",
      event: { seq: 100 + events.length, type, time, data: { turn, ...data } },
    });
  }
  for (const turn of [9876, 9877]) {
    const at = turn === 9876 ? 1000 : 2000;
    add(turn, "turn/start", at);
    add(turn, "user/message", at, {
      content: [
        text("=1+1"),
        { type: "image", data: "image-data" },
        { type: "reasoning", text: "private" },
      ],
    });
    add(turn, "tool/call", at, {
      name: "read",
      callId: "same",
      arguments: { turn },
    });
    add(turn, "tool/result", at + 5, {
      message: { toolCallId: "same", content: [text("short")] },
      meta: {
        codexhostOutput: [
          { reference: { sessionId, seq: 100 + events.length, part: 0, turn } },
        ],
      },
    });
    add(turn, "assistant/message", at + 7, {
      message: { content: [text("A & B <tag>")] },
    });
    add(turn, "turn/end", at + 10, { reason: { kind: "completed" } });
  }
  const pages = [],
    refs = [];
  let count = 0;
  const options = {
    sessionId,
    t,
    signal: new AbortController().signal,
    request: async (method, params) => {
      if (method === "session/projections")
        return {
          asOfSeq: count++ ? 120 : 111,
          values: {
            harnessIdentity: { id: "codex" },
            codexhostTurnTimes:
              count === 1
                ? { 9877: { start: 2000 } }
                : { 9876: { start: 1000 }, 9877: { start: 2000 } },
          },
        };
      if (method === "session/page") {
        pages.push([params.throughSeq, params.beforeSeq]);
        const end = (params.beforeSeq ?? params.throughSeq + 1) - 100;
        const start = Math.max(end - 4, 0);
        return { records: events.slice(start, end), hasMore: start > 0 };
      }
      if (method === "session/toolOutput") {
        refs.push(params);
        return { text: "full " + params.turn };
      }
      throw Error("unexpected request");
    },
    invoke: async (_, params) => {
      assert.deepEqual(params, { sessionId, starts: [1000, 2000] });
      return {
        status: "ok",
        matched: [1, 2],
        entries: [
          { kind: "baseInstructions", text: "base", at: 800, initial: true },
          {
            kind: "developer",
            text: "rules",
            at: 901,
            second: 1,
            beforeInput: true,
          },
          {
            kind: "turnContext",
            text: "config",
            at: 2001,
            second: 2,
            beforeInput: true,
          },
        ],
      };
    },
  };
  return { options, pages, refs, events };
}

test("Export all pages against the original cursor, pair reused IDs by turn and merge local records once", async () => {
  const { options, pages, refs } = sample();
  const rows = (await timelineRows(options)).map((r) => r.values);
  assert.deepEqual(pages, [
    [111, undefined],
    [111, 108],
    [111, 104],
  ]);
  assert.equal(rows.length, 15);
  assert.deepEqual(
    rows.map((r) => r[2]),
    rows.map((r) => r[2]).sort(),
  );
  assert.deepEqual(
    rows.slice(0, 5).map((r) => r[6]),
    ["base", "rules", "", "=1+1\n\n[图片附件]", '{\n  "turn": 9876\n}'],
  );
  assert.deepEqual(
    rows.filter((r) => r[6].startsWith("full")).map((r) => [r[1], r[5], r[6]]),
    [
      [1, "read", "full 9876"],
      [2, "read", "full 9877"],
    ],
  );
  assert.deepEqual(
    refs.map((r) => r.seq),
    [103, 109],
  );
  assert.doesNotMatch(JSON.stringify(rows), /image-data|private|short/);
});

test("Check references before fetching a result and mark unavailable context", async () => {
  const { options, events, refs } = sample();
  events[3].event.data.meta.codexhostOutput[0].reference.sessionId = "wrong";
  options.invoke = async () => {
    throw Error("unavailable");
  };
  const rows = (await timelineRows(options)).map((r) => r.values);
  assert.equal(refs.length, 1);
  assert.equal(rows[3][6], "short");
  assert.equal(rows[3][7], t("previewOnly"));
  assert.equal(rows[0][7], t("nativeUnavailable"));
});

test("Never silently complete a broken page chain or export restricted or cancelled sessions", async () => {
  const { options, events } = sample();
  events[4].event.seq = 106;
  await assert.rejects(timelineFile(options), /History changed/);
  await assert.rejects(
    timelineFile({
      ...options,
      request: async () => ({ asOfSeq: 1, values: { title: "AI 勿读" } }),
    }),
    /Unavailable/,
  );
  await assert.rejects(
    timelineFile({ ...sample().options, signal: AbortSignal.abort() }),
    { name: "AbortError" },
  );
});

test("Long Unicode text continues without truncation, unknown clocks stay blank", async () => {
  const { options, events } = sample();
  const original = "a".repeat(31999) + "🧭" + "界".repeat(33000);
  events[4].event.data.message.content = [text(original)];
  events[4].event.time = null;
  const rows = (await timelineRows(options))
    .map((r) => r.values)
    .filter((r) => r[1] === 1 && r[3] === t("output"));
  assert.equal(rows.length, 3);
  assert.equal(rows.map((row) => row[6]).join(""), original);
  assert.ok(
    rows.every(
      (r) =>
        r[0] === rows[0][0] &&
        r[2] === "" &&
        r[6].length <= 32000 &&
        r[6].isWellFormed(),
    ),
  );
});

test("English workbook uses literal Excel text, escapes markup, freezes and filters headings", async () => {
  const { blob, name } = await timelineFile({
    ...sample().options,
    t: labels("en"),
  });
  assert.match(name, /^Activity timeline-.+\.xlsx$/);
  assert.equal(
    blob.type,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
  const xml = await blob.text();
  assert.match(xml, /state="frozen"/);
  assert.match(xml, /autoFilter ref="A1:H16"/);
  assert.match(xml, /A &amp; B &lt;tag&gt;/);
  assert.match(xml, /t="inlineStr"><is><t xml:space="preserve">=1\+1/);
  assert.doesNotMatch(xml, /<f[ >]|image-data|private/);
});
