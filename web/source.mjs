import { nativeContext } from "./context.mjs";
import { collectDetails } from "./details.mjs";
import { progressTracker } from "./progress.mjs";
import { summarize, diagnose } from "./diagnose.mjs";

export async function read(method, args, signal) {
  const rpcId = crypto.randomUUID();
  const res = await fetch("api/" + method, {
    method: "POST",
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      type: "client-request",
      rpcId,
      method,
      payload: { args },
    }),
  });
  if (!res.ok) throw Error("unavailable");
  const data = await res.json();
  if (
    data.type !== "server-response" ||
    data.rpcId !== rpcId ||
    data.result?.ok !== true
  )
    throw Error("invalid response");
  return data.result.value;
}

// One reader per observed session. The page API extends the window back to the
// enclosing turn boundary. Only an open drawer needs message previews.
export function reader(sessionId, compact = false, invoke) {
  let cache;
  const progress = progressTracker();
  return async (running, signal, force, projection) => {
    const { asOfSeq, values } =
      projection ?? (await read("session/projections", { sessionId }, signal));
    if (/AI\s*勿读/i.test(values?.title)) throw Error("restricted");
    if (!values || !Number.isSafeInteger(asOfSeq))
      throw Error("invalid projection");
    if (
      force ||
      cache?.seq !== asOfSeq ||
      cache?.turnId !== values.codexhostActiveTurnId
    ) {
      const page = await read(
        "session/page",
        { address: { sessionId }, throughSeq: asOfSeq, maxMessages: 1 },
        signal,
      );
      let seq = -1;
      for (const r of page.records) {
        if (
          r.type !== "event" ||
          !Number.isSafeInteger(r.event.seq) ||
          r.event.seq <= seq ||
          r.event.seq > asOfSeq
        )
          throw Error("invalid page");
        seq = r.event.seq;
      }
      const summary = summarize(page.records);
      // Alerts only use the newest event and the turn boundary.
      if (compact && summary?.rows.length > 2)
        summary.rows = [summary.rows[0], summary.rows.at(-1)];
      cache = {
        seq: asOfSeq,
        turnId: values.codexhostActiveTurnId,
        summary,
        details:
          !compact && summary
            ? collectDetails(page.records, summary.rows)
            : undefined,
      };
    }
    const data = progress(
      diagnose(cache.summary, values, running),
      cache.summary,
      values,
    );
    if (cache.details && data.rows.length) {
      const live = new Map();
      for (const id of cache.summary.pendingIds) {
        const output = values.codexhostToolOutput?.[id];
        if (typeof output === "string" && output) live.set(id, output);
      }
      const start = values.codexhostTurnTimes?.[data.turn]?.start;
      if (
        invoke &&
        data.agent === "Codex" &&
        (!cache.context || cache.contextStart !== start)
      ) {
        signal?.throwIfAborted();
        cache.context = await nativeContext(
          invoke,
          sessionId,
          data,
          values,
          cache.details,
        );
        cache.contextStart = start;
        signal?.throwIfAborted();
      }
      return {
        ...data,
        seq: asOfSeq,
        details: cache.details,
        live,
        ...(data.agent === "Codex" && cache.context),
      };
    }
    return { ...data, seq: asOfSeq };
  };
}
