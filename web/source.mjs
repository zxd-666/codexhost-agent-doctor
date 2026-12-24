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
// enclosing turn boundary. Cache only the reduced timeline between polls.
export function reader(sessionId, compact = false) {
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
      };
    }
    const data = progress(
      diagnose(cache.summary, values, running),
      cache.summary,
      values,
    );
    return { ...data, seq: asOfSeq };
  };
}
