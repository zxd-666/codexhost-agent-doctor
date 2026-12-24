// Host progress is a snapshot, not a stream of new events. Compare measurements
// within a single turn, even when the persisted history sequence hasn't changed.
const stages = new Set([
  "replyStarted",
  "replyReceived",
  "toolStarted",
  "toolCompleted",
  "commandCompleted",
  "awaitingInput",
  "sleeping",
]);
const time = (n) =>
  Number.isSafeInteger(n) && n > 0 && n < 8640000000000000 ? n : null;

export function currentProgress(values, start) {
  const p = values.codexhostThreadProgress;
  if (!p || !stages.has(p.stage)) return null;
  const at = time(p.atMs);
  if (p.turnId ? p.turnId !== values.codexhostActiveTurnId : !at || !start)
    return null;
  if (at && start && at < start) return null;
  return p;
}

// Ephemeral comparison only. Never retain the tool text or expose its fingerprint.
function tailSample(output) {
  let value = 0;
  for (let i = Math.max(0, output.length - 512); i < output.length; i++)
    value = (Math.imul(value, 31) + output.charCodeAt(i)) | 0;
  return value;
}

export function progressTracker() {
  let previous;
  return (data, summary, values, now = Date.now()) => {
    if (!data.active) {
      previous = undefined;
      return data;
    }
    const nativeId = values.codexhostActiveTurnId;
    const reported = currentProgress(values, data.start);
    const stage = reported?.stage ?? null;
    const stageAt = stage ? time(reported.atMs) : null;
    const same =
      previous &&
      previous.turn === summary.turn &&
      previous.nativeId === nativeId &&
      previous.start === data.start;
    // Fixed-size rolling output can advance without increasing the length.
    const samples = new Map();
    let observed = null;
    for (const id of summary.pendingIds) {
      const output = values.codexhostToolOutput?.[id];
      const length = typeof output === "string" ? output.length : 0;
      const prior = same ? previous.samples.get(id) : null;
      const tail = length ? tailSample(output) : 0;
      const changed =
        prior &&
        length > 0 &&
        (length > prior.length ||
          (length === prior.length && prior.tail !== tail));
      const growth = changed ? now : prior?.growth;
      samples.set(id, { length, tail, growth });
      if (growth) observed = Math.max(observed ?? 0, growth);
    }
    const last =
      Math.max(
        data.last ?? 0,
        stageAt ?? 0,
        observed ?? 0,
        same ? (previous.last ?? 0) : 0,
      ) || null;
    previous = {
      turn: summary.turn,
      nativeId,
      start: data.start,
      samples,
      last,
    };

    let state = data.state,
      wake = null;
    if (
      state === "retrying" &&
      stageAt &&
      data.rows[0]?.at &&
      stageAt > data.rows[0].at &&
      [
        "replyStarted",
        "replyReceived",
        "toolStarted",
        "toolCompleted",
        "commandCompleted",
      ].includes(stage)
    )
      state = "running";
    if (!["approval", "question"].includes(state)) {
      if (stage === "awaitingInput") state = "awaitingInput";
      else if (stage === "sleeping") {
        state = "sleeping";
        const sleep = reported.sleep;
        wake =
          time(sleep?.expectedWakeAtMs) ??
          (time(sleep?.startedAtMs) &&
          Number.isSafeInteger(sleep.durationMs) &&
          sleep.durationMs >= 0
            ? time(sleep.startedAtMs + sleep.durationMs)
            : null);
      } else if (
        state === "running" &&
        stageAt &&
        stageAt >= (data.last ?? 0)
      ) {
        if (stage === "replyStarted") state = "replyStarted";
        if (stage === "toolStarted") state = "waitingTool";
      }
    }
    return { ...data, last, state, stage, stageAt, observed, wake };
  };
}

export function advice(d, stale, now = Date.now()) {
  if (stale) return "stale";
  if (["disconnected", "reconnecting"].includes(d.connection))
    return "connectionHint";
  if (["approval", "question", "awaitingInput"].includes(d.state))
    return "respond";
  if (d.state === "sleeping")
    return d.wake && now >= d.wake ? "wakeDue" : "planned";
  if (d.state === "aborted") return "checkOwner";
  if (d.state === "auth") return "signIn";
  if (d.state === "limited") return "rateWait";
  if (d.state === "quota") return "checkQuota";
  if (["blocked", "failed", "unknownEnd", "unconfirmed"].includes(d.state))
    return "check";
  if (d.state === "retrying")
    return d.consecutiveRetries >= 3 ? "retryLoop" : "retryWait";
  if (d.active && d.last) {
    const age = now - d.last;
    if (d.state === "waitingTool") {
      if (d.tools.some((t) => t === "shell"))
        return age >= 600000 ? "longShell" : null;
      return age >= 180000 ? "longTool" : null;
    }
    if (age >= 90000) return "noProgress";
  }
  if (d.errors) return "review";
}
