import { currentProgress } from "./progress.mjs";
import { read } from "./source.mjs";

const order = ["waiting", "issues", "running", "idle"];
const validId = (id) => typeof id === "string" && !!id && id.length <= 256;
const time = (n) =>
  Number.isSafeInteger(n) && n > 0 && n < 8640000000000000 ? n : null;
const string = (x) => (typeof x === "string" ? x.trim() : "");
export function compareRows(a, b) {
  return (
    order.indexOf(a.group) - order.indexOf(b.group) ||
    (b.updated || 0) - (a.updated || 0) ||
    a.id.localeCompare(b.id)
  );
}

// Always finish pagination before publishing counts. Repeated ancestors, drafts
// and excluded sessions can be returned on more than one catalog page.
export async function catalogPages(request, signal, targets) {
  const items = new Map(),
    excluded = new Set(),
    seen = new Set();
  let cursor;
  do {
    const page = await request(
      "session/list",
      cursor ? { cursor } : {},
      signal,
    );
    if (!Array.isArray(page?.items)) throw Error("Invalid catalog");
    for (const id of page.archivedSessionIds ?? []) excluded.add(id);
    for (const x of page.items) {
      if (!validId(x?.sessionId)) continue;
      if (
        x.blank ||
        x.projections?.values?.sessionListMetadata?.showInSidebar === false
      ) {
        excluded.add(x.sessionId);
        continue;
      }
      const old = items.get(x.sessionId);
      if (!old || x.updatedAt > old.updatedAt) items.set(x.sessionId, x);
    }
    cursor = page.nextCursor;
    if (
      targets &&
      [...targets].every((id) => items.has(id) || excluded.has(id))
    )
      break;
    if (
      cursor != null &&
      (typeof cursor !== "string" || !cursor || seen.has(cursor))
    )
      throw Error("Invalid cursor");
    seen.add(cursor);
  } while (cursor);
  return { items, excluded, short: !!cursor };
}

async function loadedSessions(signal) {
  const response = await fetch("api/ch/v1/rpc", {
    method: "POST",
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      method: "codexhost/sessions/loaded/list",
      params: {},
    }),
  });
  if (!response.ok) throw Error("Session status unavailable");
  const { result } = await response.json();
  if (!Array.isArray(result)) throw Error("Invalid loaded list");
  return result;
}

export function combine({ items, excluded }, loaded, tree) {
  const nodes = new Map(Object.entries(tree?.nodes ?? {}));
  const hosts = new Map(
    loaded.filter((x) => validId(x?.threadId)).map((x) => [x.threadId, x]),
  );
  const ids = new Set([...items.keys(), ...hosts.keys()]);
  for (const [id, node] of nodes)
    if (validId(id) && ["running", "waiting"].includes(node.status))
      ids.add(id);
  const rows = [];
  for (const id of ids) {
    const x = items.get(id),
      node = nodes.get(id),
      host = hosts.get(id);
    if (excluded.has(id) || node?.archived || id.startsWith("draft-")) continue;
    const v = x?.projections?.values ?? {},
      flags = Array.isArray(v.activeFlags) ? v.activeFlags : [];
    const title = string(v.title) || string(node?.title) || string(host?.title);
    const agent =
      string(v.harnessIdentity?.name) ||
      string(v.harnessIdentity?.id) ||
      string(node?.harnessId) ||
      string(host?.harnessId);
    const restricted = [v.title, node?.title, host?.title].some((t) =>
      /AI\s*勿读/i.test(string(t)),
    );
    const active =
      !!x?.running ||
      ["running", "waiting"].includes(node?.status) ||
      host?.state === "running";
    const row = {
      id,
      title: restricted ? "AI 勿读" : title,
      agent,
      cwd: string(x?.cwd),
      child: !!(
        x?.parentSessionId ||
        tree?.parents?.[id] ||
        v.threadTreeParent
      ),
      updated: time(x?.updatedAt),
      active,
      restricted,
      group: active ? "running" : "idle",
      status: active ? "running" : "idle",
    };
    if (flags.includes("waitingOnApproval")) mark(row, "waiting", "approval");
    else if (flags.includes("waitingOnUserInput"))
      mark(row, "waiting", "answer");
    else if (node?.status === "waiting") mark(row, "waiting", "waiting");
    else if (host?.state === "failed") mark(row, "issues", "hostFailure");
    else if (host?.state === "blocked") mark(row, "issues", "blocked");
    else if (v.nativeInteractionError) mark(row, "issues", "interaction");
    else if (
      ["reconnecting", "disconnected"].includes(v.nativeConnection?.state)
    )
      mark(row, "issues", v.nativeConnection.state);
    else if (x?.agentAvailable === false) mark(row, "issues", "unavailable");
    else if (host?.state === "busy" && !active) mark(row, "running", "busy");
    else if (host?.state === "closing" && !active) mark(row, "idle", "closing");
    rows.push(row);
  }
  return rows;
}
function mark(row, group, status) {
  row.group = group;
  row.status = status;
}

export function enrich(row, values) {
  const latest = Object.entries(values?.codexhostTurnTimes ?? {}).sort(
    ([a], [b]) => Number(b) - Number(a),
  )[0]?.[1];
  if (latest?.end == null && time(latest?.start)) row.started = latest.start;
  const stage = currentProgress(values, row.started)?.stage;
  const question = values?.userQuestions?.active?.[0];
  if (
    values?.nativeConnection?.state === "connected" &&
    ["reconnecting", "disconnected"].includes(row.status)
  )
    mark(row, "running", "running");
  if (question || stage === "awaitingInput") {
    row.question = question?.callId;
    if (question && row.status !== "approval") {
      const approval =
        question.id === "approval" ||
        question.questions?.some((q) => q.id === "approval");
      mark(row, "waiting", approval ? "approval" : "answer");
    } else if (row.group !== "waiting") mark(row, "waiting", "waiting");
  } else if (row.group !== "waiting") {
    const link = values?.nativeConnection?.state;
    if (["disconnected", "reconnecting"].includes(link))
      mark(row, "issues", link);
    else if (values?.nativeInteractionError) mark(row, "issues", "interaction");
    else if (
      row.group === "running" &&
      [
        "sleeping",
        "replyStarted",
        "toolStarted",
        "toolCompleted",
        "commandCompleted",
        "replyReceived",
      ].includes(stage)
    )
      row.status = stage;
  }
}
export async function scan(tree, signal, inspect, targets) {
  const [pages, loaded] = await Promise.all([
    catalogPages(read, signal, targets),
    loadedSessions(signal).catch(() => null),
  ]);
  // A new loaded session not yet in the recent pages needs the full exclusion list.
  if (
    pages.short &&
    (!loaded ||
      loaded.some(
        (h) =>
          ["running", "busy"].includes(h.state) &&
          !pages.items.has(h.threadId) &&
          !pages.excluded.has(h.threadId),
      ))
  )
    return scan(tree, signal, inspect);
  const rows = combine(pages, loaded ?? [], tree);
  // A monitor without alerts needs only the current turn clock.
  const queue = rows.filter(
    (r) => (r.active || r.group === "waiting") && !r.restricted,
  );
  let partial = !loaded || !!tree?.truncated;
  async function worker() {
    for (let row; (row = queue.shift());) {
      signal.throwIfAborted();
      try {
        const result = await read(
          "session/projections",
          { sessionId: row.id },
          signal,
        );
        if (!result?.values) throw Error("missing metadata");
        const values = result.values;
        if (/AI\s*勿读/i.test(string(values.title))) {
          row.restricted = true;
          row.title = "AI 勿读";
          continue;
        }
        enrich(row, values);
        row.turn = values.codexhostActiveTurnId ?? row.started;
        if (inspect && row.group === "running" && row.status !== "sleeping")
          await inspect(row, result, signal);
      } catch {
        signal.throwIfAborted();
        row.incomplete = true;
        partial = true;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(3, queue.length) }, worker));
  signal.throwIfAborted();
  return { rows: rows.sort(compareRows), partial, short: pages.short };
}

export function selectRows(rows, { group, agent, cwd, minutes, query }, now) {
  const needle = query.trim().toLowerCase();
  return rows.filter(
    (r) =>
      (group === "all" || r.group === group) &&
      (!agent || r.agent === agent) &&
      (!cwd || r.cwd === cwd) &&
      (!minutes || (r.started && now - r.started >= minutes * 60000)) &&
      (!needle ||
        [r.title, r.agent, r.cwd].some((x) =>
          x.toLowerCase().includes(needle),
        )),
  );
}
