import { homedir } from "node:os";
import { join, basename, dirname, relative, isAbsolute } from "node:path";
import { constants, realpathSync, statSync } from "node:fs";
import { open } from "node:fs/promises";

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const restricted = /AI\s*勿读/i;
const failure = (status) => ({ status, entries: [] });

// Only look up one local, unarchived session. The Web client never supplies
// filesystem paths, SQL, search terms, or titles used for authorization.
function locate(home, id) {
  const sqlite = process.getBuiltinModule("node:sqlite");
  if (!sqlite) return;
  const db = new sqlite.DatabaseSync(join(home, "state_5.sqlite"), {
    readOnly: true,
  });
  try {
    const row = db
      .prepare(
        "SELECT rollout_path,title,name FROM threads WHERE id=? AND archived=0",
      )
      .get(id);
    if (!row || restricted.test(row.title) || restricted.test(row.name)) return;
    const root = realpathSync(join(home, "sessions"));
    const path = realpathSync(row.rollout_path);
    const rel = relative(root, path);
    if (
      isAbsolute(rel) ||
      rel.startsWith("..") ||
      !/^\d{4}[/\\]\d{2}[/\\]\d{2}$/.test(dirname(rel)) ||
      !basename(path).startsWith("rollout-") ||
      !basename(path).endsWith("-" + id + ".jsonl") ||
      !statSync(path).isFile()
    )
      return;
    return path;
  } finally {
    db.close();
  }
}

// Skip large binary attachments and tool responses without buffering the full
// transcript. The first record must identify the session, even for forked logs.
async function* records(file) {
  let line = "",
    skip = false;
  const stream = file.createReadStream({ encoding: "utf8", autoClose: false });
  for await (const chunk of stream) {
    let from = 0;
    while (from < chunk.length) {
      const end = chunk.indexOf("\n", from);
      if (!skip) {
        line += chunk.slice(from, end < 0 ? undefined : end);
        if (line.length > 1024 * 1024) {
          // A large image can hide the first user message. Preserve its
          // boundary so later developer notes do not become startup context.
          const header = line.slice(0, 300);
          const role =
            /"payload"\s*:\s*\{\s*"type"\s*:\s*"message"\s*,\s*(?:"id"\s*:\s*(?:null|"[^"]*")\s*,\s*)?"role"\s*:\s*"(user|system|developer)"/.exec(
              header,
            )?.[1];
          if (role) yield { type: "oversized", payload: { role } };
          line = "";
          skip = true;
        }
      }
      if (end < 0) break;
      if (
        !skip &&
        line &&
        /"(?:session_meta|task_started|turn_context|message|task_complete|turn_aborted)"/.test(
          line.slice(0, 300),
        )
      ) {
        yield JSON.parse(line);
      }
      line = "";
      skip = false;
      from = end + 1;
    }
  }
  if (line && !skip) {
    // An active writer can leave an incomplete trailing record.
    try {
      yield JSON.parse(line);
    } catch {}
  }
}

const contextFields = [
  "cwd",
  "model",
  "effort",
  "approval_policy",
  "sandbox_policy",
  "current_date",
  "timezone",
  "permission_profile",
];
function contextText(p) {
  const value = {};
  for (const key of contextFields) {
    const field = p[key];
    if (typeof field === "string" && field) value[key] = field;
    else if (key === "sandbox_policy" && typeof field?.type === "string")
      value[key] = field.type;
  }
  return Object.keys(value).length ? JSON.stringify(value, null, 2) : "";
}

function messageText(p) {
  return Array.isArray(p.content)
    ? p.content
        .filter((b) => b?.type === "input_text" && typeof b.text === "string")
        .map((b) => b.text.trim())
        .filter(Boolean)
    : [];
}

function projectBlocks(parts) {
  const blocks = [];
  for (const text of parts) {
    const rules =
      /^# AGENTS\.md instructions for [^\n]+\s*<INSTRUCTIONS>([\s\S]+)<\/INSTRUCTIONS>$/.exec(
        text,
      );
    const env = /^<environment_context>([\s\S]+)<\/environment_context>$/.exec(
      text,
    );
    if (rules) blocks.push(["projectRules", rules[1].trim()]);
    else if (env) blocks.push(["environment", env[1].trim()]);
    else return [];
  }
  return blocks;
}

// A session's opening context is historical. Never label it as re-injected
// on each turn. Do not project responses, hidden reasoning, or tool payloads.
export async function extract(source, { sessionId, start, turnId, starts }) {
  const entries = [];
  // A session export matches several turns in one pass over the local log.
  // Do not repeat the opening context on each page, or guess on tied clocks.
  const requested =
    starts && new Map(starts.map((s) => [Math.floor(s / 1000), 0]));
  let seenMeta = false,
    turn,
    second,
    lastConfiguration,
    opening = true,
    beforeInput = true,
    match = false,
    hits = 0,
    remaining = 900000,
    partial = false;
  function add(kind, at, text, initial = false, before = false) {
    if (!text || !Number.isFinite(at)) return;
    const bytes = Buffer.byteLength(JSON.stringify(text));
    if (entries.length >= (requested ? 2000 : 160) || bytes > remaining) {
      partial = true;
      return;
    }
    remaining -= bytes;
    entries.push({ kind, at, text, initial, beforeInput: before });
    if (requested && second !== undefined) entries.at(-1).second = second;
  }
  for await (const { type, timestamp, payload: p } of source) {
    const at = Date.parse(timestamp);
    if (!seenMeta) {
      if (type !== "session_meta" || p?.id !== sessionId)
        return failure("unavailable");
      seenMeta = true;
      if (typeof p.base_instructions?.text === "string")
        add("baseInstructions", at, p.base_instructions.text, true);
      continue;
    }
    if (type === "session_meta") return failure("unavailable");
    if (type === "event_msg" && p?.type === "task_started") {
      if (turn) opening = false;
      turn = p.turn_id;
      beforeInput = true;
      lastConfiguration = undefined;
      second = Number.isSafeInteger(p.started_at)
        ? p.started_at
        : Math.floor(at / 1000);
      match =
        !!turn &&
        (requested
          ? requested.has(second)
          : turnId
            ? turn === turnId
            : second === Math.floor(start / 1000));
      if (match && requested) requested.set(second, requested.get(second) + 1);
      if (match) hits++;
      continue;
    }
    if (!turn || (!match && (requested || !(opening && beforeInput)))) continue;
    if (p?.turn_id && p.turn_id !== turn) continue;
    if (type === "oversized") {
      if (p.role === "user") beforeInput = false;
      else partial = true;
      continue;
    }
    if (
      type === "event_msg" &&
      ["task_complete", "turn_aborted"].includes(p?.type)
    ) {
      beforeInput = false;
      match = false;
      continue;
    }
    if (type === "turn_context" && match && p?.turn_id === turn) {
      // Compaction can repeat the configuration within the same turn.
      const text = contextText(p);
      if (text && text !== lastConfiguration) {
        add("turnContext", at, text, false, !lastConfiguration || beforeInput);
        lastConfiguration = text;
      }
      continue;
    }
    if (type !== "response_item" || p?.type !== "message") continue;
    if (p.role === "user") {
      const parts = messageText(p);
      const blocks = projectBlocks(parts);
      // A rules update can arrive during a turn. Require the full Codex
      // wrapper and replacement marker, not just an AGENTS.md mention.
      const update =
        blocks.length === 1 &&
        blocks[0][0] === "projectRules" &&
        blocks[0][1].startsWith(
          "These AGENTS.md instructions replace all previously provided AGENTS.md instructions.",
        );
      if (beforeInput || update)
        for (const [kind, text] of blocks)
          add(kind, at, text, !match, beforeInput);
      if (!blocks.length) beforeInput = false;
    } else if (p.role === "developer" || p.role === "system") {
      const text = messageText(p).join("\n\n");
      const kind =
        p.role === "system"
          ? "recordedSystem"
          : /^<command_sessions>/.test(text)
            ? "terminalNotice"
            : "developer";
      add(kind, at, text, !match, beforeInput);
    }
  }
  if (requested) {
    const matched = [...requested].filter(([, n]) => n === 1).map(([s]) => s);
    if (!matched.length) return failure("unmatched");
    return {
      status: partial ? "partial" : "ok",
      matched,
      entries: entries.filter(
        (e) => e.second === undefined || requested.get(e.second) === 1,
      ),
    };
  }
  if (hits !== 1) return failure("unmatched");
  return { status: partial ? "partial" : "ok", entries };
}

export async function readContext(params, home = join(homedir(), ".codex")) {
  const batch = Array.isArray(params?.starts);
  const validTime = (n) => Number.isSafeInteger(n) && n > 0;
  if (
    !params ||
    typeof params.sessionId !== "string" ||
    !uuid.test(params.sessionId) ||
    (batch
      ? params.starts.length < 1 ||
        params.starts.length > 256 ||
        !params.starts.every(validTime)
      : !validTime(params.start)) ||
    (params.turnId != null &&
      (typeof params.turnId !== "string" || !uuid.test(params.turnId))) ||
    Object.keys(params).some(
      (k) =>
        !(
          batch ? ["sessionId", "starts"] : ["sessionId", "start", "turnId"]
        ).includes(k),
    )
  )
    return failure("unavailable");
  try {
    const path = locate(home, params.sessionId);
    if (!path) return failure("unavailable");
    const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
      return await extract(records(file), params);
    } finally {
      await file.close();
    }
  } catch {
    return failure("unavailable");
  }
}

export function activate(ctx) {
  ctx.handle("context", (params) => readContext(params));
}
