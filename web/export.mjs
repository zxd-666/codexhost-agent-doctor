import { read } from "./source.mjs";
import { summarize } from "./diagnose.mjs";
import {
  category,
  collectDetails,
  eventText,
  formatted,
  outputReference,
} from "./details.mjs";
import { mergeContext } from "./context.mjs";
import { writeWorkbook } from "./xlsx.mjs";

function localTime(at) {
  if (!at) return "";
  const date = new Date(at);
  return new Date(at - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, -1)
    .replace("T", " ");
}

function checkProjection({ asOfSeq, values }) {
  if (
    !Number.isSafeInteger(asOfSeq) ||
    !values ||
    /AI\s*勿读/i.test(values.title)
  )
    throw Error("Unavailable session");
}

// Keep a fixed upper cursor. Group events by their own turn before pairing
// calls: the Host can reuse a call ID or replay the same clock on later turns.
async function history(sessionId, throughSeq, signal, request) {
  let beforeSeq,
    pending = [];
  const turns = [];
  for (;;) {
    signal.throwIfAborted();
    const page = await request(
      "session/page",
      {
        address: { sessionId },
        throughSeq,
        beforeSeq,
        maxMessages: 50,
      },
      signal,
    );
    if (
      !Array.isArray(page.records) ||
      typeof page.hasMore !== "boolean" ||
      (!page.records.length && page.hasMore)
    )
      throw Error("Invalid page");
    let next = beforeSeq ?? throughSeq + 1;
    for (let i = page.records.length - 1; i >= 0; i--) {
      const r = page.records[i];
      if (
        r.type !== "event" ||
        !Number.isSafeInteger(r.event?.seq) ||
        r.event.seq !== next - 1
      )
        throw Error("History changed");
      next = r.event.seq;
      pending.push(r);
      if (r.event.type !== "turn/start") continue;
      const records = pending.reverse();
      pending = [];
      const summary = summarize(records);
      if (!Number.isSafeInteger(summary.turn)) throw Error("Invalid turn");
      const details = collectDetails(records, summary.rows);
      // Binary attachments are never embedded in a workbook.
      for (const detail of details.values()) {
        for (const key of ["content", "result"])
          if (detail[key])
            detail[key] = detail[key].map((b) =>
              b.type === "image" ? { type: "image" } : b,
            );
      }
      turns.push({
        turn: summary.turn,
        rows: summary.rows,
        details,
        active: !summary.end,
        state: summary.end,
      });
    }
    if (!page.hasMore) break;
    beforeSeq = next;
  }
  if (
    !turns.length ||
    pending.some((r) =>
      [
        "user/message",
        "assistant/message",
        "tool/call",
        "tool/result",
      ].includes(r.event.type),
    )
  )
    throw Error("Incomplete history");
  return turns.reverse();
}

async function addContext(turns, times, sessionId, invoke, signal, t) {
  const seconds = new Map();
  for (const turn of turns) {
    const start = times?.[turn.turn]?.start;
    turn.note = t("nativeUnmatched");
    if (!Number.isSafeInteger(start) || start <= 0) continue;
    const second = Math.floor(start / 1000);
    seconds.set(second, seconds.has(second) ? null : turn);
  }
  const keys = [...seconds.keys()].filter((s) => seconds.get(s));
  async function batch(slice) {
    signal.throwIfAborted();
    let result;
    try {
      result = await invoke("context", {
        sessionId,
        starts: slice.map((s) => s * 1000),
      });
    } catch {
      result = { status: "unavailable" };
    }
    signal.throwIfAborted();
    if (result.status === "partial" && slice.length > 1) {
      const mid = Math.floor(slice.length / 2);
      await batch(slice.slice(0, mid));
      return batch(slice.slice(mid));
    }
    for (const second of slice) {
      const turn = seconds.get(second);
      if (!result.matched?.includes(second)) {
        if (result.status !== "unmatched") turn.note = t("nativeUnavailable");
        continue;
      }
      const entries = result.entries.filter(
        (e) =>
          e.second === second ||
          (e.kind === "baseInstructions" && turn === turns[0]),
      );
      Object.assign(
        turn,
        mergeContext(
          turn,
          turn.details,
          { ...result, entries },
          { groupNotices: false },
        ),
      );
      turn.note = result.status === "partial" ? t("nativePartial") : "";
    }
  }
  for (let i = 0; i < keys.length; i += 256)
    await batch(keys.slice(i, i + 256));
}

async function describe(row, turn, ctx) {
  const { t, sessionId, request, signal, live } = ctx;
  const detail = turn.details.get(row.seq);
  const notes = [];
  if (row.kind === "start" && turn.note) notes.push(turn.note);
  if (!row.at) notes.push(t("noTimestamp"));
  const parts = [];
  if (detail?.extra != null) parts.push(formatted(detail.extra));
  if (row.kind === "call" && detail) {
    if (detail.args != null) parts.push(formatted(detail.args));
    if (!detail.result) {
      const output = live?.[detail.id];
      if (typeof output === "string" && output)
        parts.push(t("liveResult") + "\n" + output);
      notes.push(t(turn.active ? "waitingTool" : "unsettled"));
    }
  } else if (detail) {
    for (const [index, block] of (
      detail.content ??
      detail.result ??
      []
    ).entries()) {
      if (block.type === "image") {
        parts.push("[" + t("image") + "]");
        continue;
      }
      let text = block.text;
      if (detail.previews?.some?.((p) => p?.reference?.part === index)) {
        try {
          const ref = outputReference(detail, index, sessionId, turn.turn);
          if (!ref) throw Error("Unmatched reference");
          const result = await request("session/toolOutput", ref, signal);
          if (typeof result?.text !== "string")
            throw Error("Unavailable result");
          text = result.text;
        } catch {
          signal.throwIfAborted();
          notes.push(t("previewOnly"));
        }
      }
      parts.push(text);
    }
    if (detail.error && !parts.includes(detail.error))
      parts.push(formatted(detail.error));
  }
  return {
    tool: typeof detail?.name === "string" ? detail.name : "",
    content: parts.join("\n\n"),
    notes,
  };
}

// Excel caps text at 32,767 UTF-16 units. Number continuations with the
// same event index so long tool results stay readable and reconstructible.
function split(text) {
  const chunks = [];
  while (text.length > 32000) {
    const end = /[\uD800-\uDBFF]/.test(text[31999]) ? 31999 : 32000;
    chunks.push(text.slice(0, end));
    text = text.slice(end);
  }
  chunks.push(text);
  return chunks;
}

export async function timelineRows({
  sessionId,
  t,
  signal,
  invoke,
  request = read,
}) {
  const projection = await request(
    "session/projections",
    { sessionId },
    signal,
  );
  checkProjection(projection);
  const turns = await history(sessionId, projection.asOfSeq, signal, request);
  // Paging earlier history publishes additional native turn boundaries.
  const loaded = await request("session/projections", { sessionId }, signal);
  checkProjection(loaded);
  if (loaded.asOfSeq < projection.asOfSeq) throw Error("History changed");
  if (projection.values.harnessIdentity?.id === "codex")
    await addContext(
      turns,
      loaded.values.codexhostTurnTimes,
      sessionId,
      invoke,
      signal,
      t,
    );
  const ctx = { sessionId, t, signal, request };
  const events = [];
  let last = 0;
  for (const [index, turn] of turns.entries()) {
    ctx.live =
      turn === turns.at(-1) && turn.active
        ? projection.values.codexhostToolOutput
        : undefined;
    for (const row of turn.rows.toReversed()) {
      signal.throwIfAborted();
      const { tool, content, notes } = await describe(row, turn, ctx);
      // Keep unknown clocks blank, next to the previous event. Stable sorting
      // preserves execution order when several items share a replay timestamp.
      last = row.at ?? last;
      events.push({ at: last, turn: index + 1, row, tool, content, notes });
    }
  }
  events.sort((a, b) => a.at - b.at);
  const rows = [];
  for (const [index, { turn, row, tool, content, notes }] of events.entries()) {
    const group = category(row);
    const chunks = split(content);
    for (const [i, text] of chunks.entries()) {
      const note =
        chunks.length > 1 ? [...notes, i + 1 + "/" + chunks.length] : notes;
      rows.push({
        group,
        values: [
          index + 1,
          turn,
          localTime(row.at),
          t(group),
          eventText(row, t),
          tool,
          text,
          note.join(" · "),
        ],
      });
    }
  }
  return rows;
}

export async function timelineFile(options) {
  const { t, sessionId, signal } = options;
  const rows = await timelineRows(options);
  signal.throwIfAborted();
  const blob = writeWorkbook({
    sheetName: t("timeline"),
    header: [
      "eventNumber",
      "turnNumber",
      "localTime",
      "eventCategory",
      "eventName",
      "toolName",
      "eventContent",
      "remarks",
    ].map(t),
    rows,
    widths: [10, 10, 30, 18, 36, 26, 82, 32],
  });
  const stamp = localTime(Date.now())
    .slice(0, 19)
    .replaceAll(":", "-")
    .replace(" ", "_");
  const name =
    t("timeline") +
    "-" +
    sessionId.replace(/[^a-zA-Z0-9-]/g, "").slice(-8) +
    "-" +
    stamp +
    ".xlsx";
  return { blob, name };
}
