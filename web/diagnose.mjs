// Keep summaries independent of the drawer's optional message previews.
const categories = new Map([
  ["bash", "shell"],
  ["shell", "shell"],
  ["exec_command", "shell"],
  ["commandExecution", "shell"],
  ["apply_patch", "edit"],
  ["edit", "edit"],
  ["fileChange", "edit"],
  ["write", "edit"],
  ["read", "read"],
  ["read_file", "read"],
  ["search", "search"],
  ["web_search", "search"],
  ["webSearch", "search"],
  ["spawn_agent", "delegate"],
  ["wait_agent", "delegate"],
  ["contextCompaction", "compact"],
]);
const endStates = new Map([
  ["completed", "done"],
  ["aborted", "aborted"],
  ["blocked", "blocked"],
  ["error", "failed"],
]);
const kinds = new Map([
  ["turn/start", "start"],
  ["user/message", "input"],
  ["system/message", "system"],
  ["developer/message", "system"],
  ["llm/retry", "retry"],
  ["llm/retry-started", "retrying"],
  ["compaction/start", "compact"],
  ["compaction/end", "compacted"],
  ["approval/asked", "approval"],
  ["approval/decided", "decided"],
  ["workspace/changes", "changes"],
]);
const stamp = (n) =>
  Number.isSafeInteger(n) && n > 0 && n < 8640000000000000 ? n : null;
function failure(code) {
  if (/^(429|rate_limit_exceeded|rate_limit)$/i.test(code)) return "limited";
  if (/^(401|unauthorized|authentication_error)$/i.test(code)) return "auth";
  if (/^(insufficient_quota|quota_exceeded)$/i.test(code)) return "quota";
  return "failed";
}

export function injected(data) {
  return data.source?.kind != null && data.source.kind !== "user";
}

export function summarize(records) {
  const events = records.map((r) => r.event);
  const first = events.findLastIndex((e) => e.type === "turn/start");
  if (first < 0) return null;
  const turn = events[first].data?.turn;
  const rows = [],
    pending = new Map(),
    approvals = new Set();
  let calls = 0,
    errors = 0,
    retries = 0,
    consecutiveRetries = 0,
    end = null,
    last = null;
  for (const event of events.slice(first)) {
    const { type, data: d = {} } = event;
    if (d.turn != null && d.turn !== turn) continue;
    const at = stamp(event.time);
    let kind = kinds.get(type),
      tool,
      number;
    if (type === "user/message" && injected(d)) kind = "system";
    if (type === "assistant/message") {
      if (
        typeof d.message?.content !== "string" &&
        !(
          Array.isArray(d.message?.content) &&
          d.message.content.some(
            (block) => block?.type === "text" || block?.type === "image",
          )
        )
      )
        continue;
      kind = "output";
    } else if (type === "tool/call") {
      tool =
        categories.get(d.name) ?? (d.name?.startsWith("mcp") ? "mcp" : "tool");
      kind = "call";
      number = ++calls;
      if (d.callId != null) pending.set(d.callId, { tool, number: calls });
    } else if (type === "tool/result") {
      const id = d.message?.toolCallId ?? d.message?.source?.callId;
      tool = pending.get(id)?.tool ?? "tool";
      number = pending.get(id)?.number;
      pending.delete(id);
      kind =
        d.error?.code === "unsettled"
          ? "unsettled"
          : d.message?.isError || d.error
            ? "toolError"
            : "returned";
      if (kind !== "returned") errors++;
    } else if (type === "turn/end") {
      end = endStates.get(d.reason?.kind) ?? "unknownEnd";
      if (end === "failed") end = failure(d.reason?.error?.code);
      kind = end;
    } else if (type === "approval/asked") approvals.add(d.id ?? d.requestId);
    else if (type === "approval/decided") approvals.delete(d.id ?? d.requestId);
    if (!kind) continue;
    if (kind === "retry") {
      retries++;
      consecutiveRetries++;
    } else if (kind !== "retrying") consecutiveRetries = 0;
    if (kind !== "retry" && kind !== "retrying" && at) last = at;
    rows.push({ kind, at, tool, number, seq: event.seq });
    if (end) break;
  }
  const lastSuccess = rows.findLast((r) => r.kind === "returned" && r.number);
  const lastFailure = rows.findLast((r) =>
    ["toolError", "unsettled"].includes(r.kind),
  );
  return {
    turn,
    lastSuccess,
    lastFailure,
    returned: rows.filter((r) => r.kind === "returned" && r.number).length,
    rows: rows.reverse(),
    last,
    calls,
    errors,
    retries,
    end,
    consecutiveRetries,
    pendingIds: [...pending.keys()],
    approval: approvals.size > 0,
    pending: [...pending.values()].map((call) => call.tool),
  };
}

export function diagnose(summary, values, running) {
  const connection =
    new Map([
      ["connected", "connected"],
      ["reconnecting", "reconnecting"],
      ["disconnected", "disconnected"],
    ]).get(values.nativeConnection?.state) ?? "unknown";
  const agent =
    new Map([
      ["codex", "Codex"],
      ["claude-code", "Claude Code"],
      ["deepseek-harness", "DSH"],
      ["hermes", "Hermes"],
      ["antigravity", "Antigravity"],
      ["pi", "Pi"],
      ["opencode", "OpenCode"],
      ["grok", "Grok"],
      ["kimi-code", "Kimi Code"],
    ]).get(values.harnessIdentity?.id) ?? "";
  const base = {
    agent,
    connection,
    rows: [],
    state: running ? "syncing" : "empty",
  };
  if (!summary || (summary.end && running)) return base;
  const { turn, end, rows, pending, calls, errors, retries, last } = summary;
  if (
    running &&
    Object.keys(values.codexhostTurnTimes ?? {}).some((n) => Number(n) > turn)
  )
    return base;
  const times = values.codexhostTurnTimes?.[turn];
  const start = stamp(times?.start) ?? rows.at(-1).at;
  const finish = end
    ? (stamp(times?.end) ?? (rows[0].at > start ? rows[0].at : null))
    : null;
  let state = end ?? (running ? "running" : "unconfirmed");
  if (!end && running) {
    const questions = values.userQuestions?.active;
    if (
      questions?.some(
        (q) =>
          q.id === "approval" ||
          q.questions?.some((item) => item.id === "approval"),
      )
    )
      state = "approval";
    else if (questions?.length) state = "question";
    else if (summary.approval) state = "approval";
    else if (values.compacting === true) state = "compact";
    else if (["retry", "retrying"].includes(rows[0].kind)) state = "retrying";
    else if (pending.length) state = "waitingTool";
  }
  return {
    agent,
    connection,
    rows,
    state,
    calls,
    errors,
    retries,
    turn,
    lastSuccess: summary.lastSuccess,
    lastFailure: summary.lastFailure,
    returned: summary.returned,
    start,
    consecutiveRetries: summary.consecutiveRetries,
    finish,
    last,
    active: !end && running,
    tools: !end && running ? pending : [],
  };
}

export function duration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
