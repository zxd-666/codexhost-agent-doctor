// Projection only. The host rows still own the diagnostic state, counters,
// alert timers and redacted report. Native entries have their own key space.
const kinds = new Set([
  "baseInstructions",
  "projectRules",
  "environment",
  "turnContext",
  "recordedSystem",
  "developer",
  "terminalNotice",
]);

export function mergeContext(
  data,
  details,
  result,
  { groupNotices = true } = {},
) {
  const rows = [...data.rows],
    view = new Map(details);
  const seen = new Set(
    rows
      .filter((r) => r.kind === "system")
      .flatMap((r) =>
        (view.get(r.seq)?.content ?? [])
          .map((b) => b.text?.trim())
          .filter(Boolean),
      ),
  );
  const inputs = rows
    .filter((r) => r.kind === "input")
    .flatMap((r) =>
      (view.get(r.seq)?.content ?? [])
        .map((b) => b.text?.trim())
        .filter(Boolean),
    );
  let developerNumber = 0;
  const notes = [];
  const initial = [];
  let firstInput = rows.findLastIndex((r) => r.kind === "input");
  if (firstInput < 0) firstInput = rows.length - 2;
  const beforeInput = firstInput + 1;
  const early = [];
  const later = [];
  for (const [i, e] of result.entries.entries()) {
    if (
      !kinds.has(e?.kind) ||
      !Number.isSafeInteger(e.at) ||
      typeof e.text !== "string" ||
      !e.text.trim()
    )
      continue;
    if (groupNotices && e.kind === "terminalNotice") {
      notes.push(e);
      continue;
    }
    const key = e.text.trim();
    if (seen.has(key)) continue;
    if (e.kind === "baseInstructions") seen.add(key);
    if (
      !e.initial &&
      ["projectRules", "environment"].includes(e.kind) &&
      inputs.some((text) => text.includes(key))
    )
      continue;
    const row = {
      seq: "native-" + i,
      kind: "system",
      native: e.kind,
      at: e.at,
      initial: !!e.initial,
    };
    if (e.kind === "developer") row.instruction = ++developerNumber;
    view.set(row.seq, { content: [{ type: "text", text: e.text }] });
    if (row.initial) initial.unshift(row);
    else if (e.beforeInput) early.unshift(row);
    else later.push(row);
  }
  // Combine transient terminal notices, without counting them as tool calls.
  if (notes.length) {
    const row = {
      seq: "native-notices",
      kind: "system",
      native: "terminalNotice",
      count: notes.length,
      at: notes.at(-1).at,
    };
    view.set(row.seq, {
      content: notes.toReversed().map((e) => ({
        type: "text",
        text: new Date(e.at).toTimeString().slice(0, 8) + "\n" + e.text,
      })),
    });
    later.push(row);
  }
  rows.splice(beforeInput, 0, ...early);
  for (const row of later) {
    const lower = rows.findIndex(
      (r) => r.kind === "input" || r.kind === "start" || r.at < row.at,
    );
    // Keep the closing event ahead of native records on historical replays.
    const offset = data.rows[0]?.kind === data.state && !data.active ? 1 : 0;
    rows.splice(Math.max(offset, lower), 0, row);
  }
  rows.push(...initial);
  return { rows, details: view, contextStatus: result.status };
}

export async function nativeContext(invoke, sessionId, data, values, details) {
  const start = values.codexhostTurnTimes?.[data.turn]?.start;
  if (!Number.isSafeInteger(start) || !start)
    return { contextStatus: "unmatched" };
  const params = { sessionId, start };
  const id = values.codexhostActiveTurnId;
  if (
    data.active &&
    typeof id === "string" &&
    /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)
  )
    params.turnId = id;
  try {
    const result = await invoke("context", params);
    if (
      ["ok", "partial"].includes(result?.status) &&
      Array.isArray(result.entries)
    )
      return mergeContext(data, details, result);
    return {
      contextStatus:
        result?.status === "unmatched" ? "unmatched" : "unavailable",
    };
  } catch {
    return { contextStatus: "unavailable" };
  }
}
