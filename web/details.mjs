// Indexed by host sequence, never by timestamp or position in a filtered list.
// Only retain renderable content. Assistant tool-call and reasoning blocks are
// not messages. Tool calls are matched by the diagnostic reducer's call number.
export function category(row) {
  if (row.tool) return "calls";
  return ["system", "input", "output"].includes(row.kind)
    ? row.kind
    : "activity";
}

export function eventText(row, t) {
  return [
    t(row.native ?? row.kind) +
      (row.instruction ? " #" + row.instruction : "") +
      (row.count ? " (" + row.count + ")" : ""),
    row.initial && t("initial"),
    row.tool && t(row.tool) + (row.number ? " #" + row.number : ""),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function outputReference(detail, index, sessionId, turn) {
  const ref =
    Array.isArray(detail.previews) &&
    detail.previews.find((p) => p?.reference?.part === index)?.reference;
  if (
    ref &&
    ref.sessionId === sessionId &&
    ref.seq === detail.resultSeq &&
    ref.turn === turn
  )
    return ref;
}

function blocks(value) {
  if (typeof value === "string") return [{ type: "text", text: value }];
  if (!Array.isArray(value)) return [];
  return value.filter(
    (b) =>
      (b?.type === "text" && typeof b.text === "string") || b?.type === "image",
  );
}

export function collectDetails(records, rows) {
  const bySeq = new Map(
    records.map(({ event }) => [event.seq, event.data ?? {}]),
  );
  const details = new Map(),
    calls = new Map();
  for (const row of rows.toReversed()) {
    const d = bySeq.get(row.seq);
    if (!d) continue;
    const group = category(row);
    if (group === "calls") {
      const pair = calls.get(row.number) ?? {};
      if (row.kind === "call") {
        pair.name = d.name;
        pair.id = d.callId;
        pair.args = d.arguments;
        calls.set(row.number, pair);
      } else {
        pair.result = blocks(d.message?.content);
        pair.resultSeq = row.seq;
        pair.previews = d.meta?.codexhostOutput;
        pair.error = d.error?.message ?? d.error?.reason ?? d.error?.code;
      }
      details.set(row.seq, pair);
    } else if (group !== "activity") {
      details.set(row.seq, {
        content: blocks(d.message?.content ?? d.content),
      });
    } else {
      const extra =
        d.reason?.error ??
        d.error ??
        d.changes ??
        d.message?.content ??
        d.message;
      if (extra != null) details.set(row.seq, { extra });
    }
  }
  return details;
}

export function formatted(value) {
  if (typeof value === "string") {
    if (!/^\s*[\[{]/.test(value)) return value;
    try {
      value = JSON.parse(value);
    } catch {
      return value;
    }
  }
  return JSON.stringify(value, null, 2);
}
