import { advice } from "./progress.mjs";
import { labels } from "./labels.mjs";

const silent = new Set(["longShell", "longTool", "noProgress"]);
const wait = new Set(["approval", "answer", "waiting"]);

export function inspectStatus(row, data, now) {
  if (!data.active || data.state === "sleeping") return;
  if (data.start && data.turn != null) {
    if (row.turn === row.started) row.turn = data.start;
    row.started = data.start;
  }
  row.turn ??= data.start;
  const hint = advice(data, false, now);
  if (hint === "respond") {
    row.group = "waiting";
    row.status =
      data.state === "approval"
        ? "approval"
        : data.state === "question"
          ? "answer"
          : "waiting";
  } else if (silent.has(hint)) {
    row.candidate = hint;
  } else if (hint === "retryLoop") {
    row.group = "issues";
    row.status = hint;
  }
}

// One incident per session. An acknowledgement lasts until recovery or a different turn.
// Keep state through an unavailable sample, without publishing an unverified alert.
function receiptKey(e) {
  if (e.turn == null && e.question == null) return null;
  return JSON.stringify([e.id, e.turn, e.question, e.code]);
}
// Store only acknowledgement keys, never conversation titles, prompts or tool output.
export function receipts(storage) {
  const key = "agent-doctor.ack.v1";
  function read() {
    try {
      return JSON.parse(storage.getItem(key) || "[]").filter(
        (x) => x?.until > Date.now(),
      );
    } catch {
      return [];
    }
  }
  return {
    get(entry) {
      const id = receiptKey(entry);
      return id && read().find((r) => r.id === id);
    },
    save(entry, clear = false) {
      const id = receiptKey(entry);
      if (!id) return;
      const list = read().filter((r) => r.id !== id);
      if (!clear)
        list.push({
          id,
          sent: !!entry.sent,
          dismissed: !!entry.dismissed,
          until: Date.now() + 86400000,
        });
      try {
        storage.setItem(key, JSON.stringify(list.slice(-100)));
      } catch {}
    },
  };
}
export function incidents(acks) {
  let current = new Map();
  return (rows, now = Date.now()) => {
    const next = new Map(),
      visible = [];
    for (const row of rows) {
      if (row.restricted) continue;
      const old = current.get(row.id);
      if (row.incomplete && row.group !== "waiting") {
        if (old) next.set(row.id, old);
        continue;
      }
      const lost =
        row.active && ["reconnecting", "disconnected"].includes(row.status);
      const code = lost ? "linkDown" : (row.candidate ?? row.status);
      if (!(lost || wait.has(code) || silent.has(code) || code === "retryLoop"))
        continue;
      const same =
        old &&
        (old.code === code ||
          (wait.has(old.code) &&
            wait.has(code) &&
            (old.code === "waiting" || code === "waiting"))) &&
        (old.question == null ||
          row.question == null ||
          old.question === row.question) &&
        (old.turn == null || row.turn == null || old.turn === row.turn);
      const entry = same
        ? old
        : { id: row.id, code, turn: row.turn, since: now };
      entry.turn ??= row.turn;
      entry.question ??= row.question;
      if (code !== "waiting" || !entry.code) entry.code = code;
      if (!same) {
        const ack = acks?.get(entry);
        entry.sent = !!ack?.sent;
        entry.dismissed = !!ack?.dismissed;
      }
      entry.title = row.title;
      next.set(row.id, entry);
      if (lost && now - entry.since < 30000) continue;
      // A first sample can be a running command whose output is already growing.
      if (silent.has(code)) {
        if (!same) continue;
        row.status = code;
        row.group = "issues";
      }
      if (!entry.dismissed) visible.push(entry);
    }
    for (const [id, old] of current)
      if (next.get(id) !== old && (old.sent || old.dismissed))
        acks?.save(old, true);
    current = next;
    return visible;
  };
}

export async function sendBanner(bridge, entry, t, valid) {
  // Host already handles approval/question banners. Never request access or change preferences.
  if (!bridge?.getState || !bridge.send || wait.has(entry.code)) return false;
  try {
    const state = await bridge.getState();
    if (
      !state.enabled ||
      state.permission !== "granted" ||
      ![undefined, "banner", "both"].includes(state.mode) ||
      !valid()
    )
      return false;
    return (
      (await bridge.send({
        title: t("title"),
        body: t(entry.code),
        kind: "agent-doctor",
        tag: "agent-doctor-" + entry.id,
        sessionId: entry.id,
      })) === true
    );
  } catch {
    return false;
  }
}

export async function deliver(bridge, entry, t, valid, acks) {
  if (
    entry.sent ||
    entry.sending ||
    entry.dismissed ||
    entry.attempts >= 2 ||
    !valid()
  )
    return;
  entry.sending = true;
  try {
    entry.attempts = (entry.attempts || 0) + 1;
    const sent = await sendBanner(bridge, entry, t, valid);
    if (sent) {
      entry.sent = true;
      if (valid()) acks?.save(entry);
    }
  } finally {
    entry.sending = false;
  }
}

export function alertView(api, acks, recovery) {
  const mount = api.dom.mount(document.body);
  const root = mount.container;
  root.classList.add("ad-root", "ad-alert");
  const info = document.createElement("div");
  info.setAttribute("role", "status");
  info.setAttribute("aria-atomic", "true");
  const title = document.createElement("strong"),
    reason = document.createElement("span"),
    view = document.createElement("button"),
    dismiss = document.createElement("button");
  view.type = dismiss.type = "button";
  view.className = "ad-open";
  dismiss.className = "ad-dismiss";
  dismiss.textContent = "×";
  info.append(title, reason);
  root.hidden = true;
  const preview = document.createElement("button");
  preview.type = "button";
  preview.className = "ad-preview";
  preview.onclick = () => {
    if (entries[0]) recovery?.open(entries[0].id);
  };
  root.append(info, preview, view, dismiss);
  let entries = [],
    failed,
    disposed = false;
  const t = (key) =>
    labels(api.locale || document.documentElement.lang || navigator.language)(
      key,
    );
  function paint() {
    if (disposed) return;
    const [entry] = entries;
    root.hidden = !entry || document.hidden;
    if (!entry) {
      title.textContent = reason.textContent = "";
      return;
    }
    const text = entry.title || t("title");
    const count =
      entries.length > 1 ? " · " + entries.length + " " + t("alerts") : "";
    const detail =
      (entry === failed ? t("alertError") : t("alert_" + entry.code)) + count;
    if (title.textContent !== text) title.textContent = text;
    if (reason.textContent !== detail) reason.textContent = detail;
    preview.hidden = !recovery?.has(entry.id);
    preview.textContent = t("scene");
    view.textContent = t(entry.retry ? "refresh" : "openSession");
    dismiss.title = t("dismiss");
    dismiss.setAttribute("aria-label", dismiss.title);
  }
  function remove(entry) {
    entry.dismissed = true;
    acks?.save(entry);
    entries = entries.filter((e) => e !== entry);
    paint();
  }
  dismiss.onclick = () => {
    if (entries.length) remove(entries[0]);
  };
  view.onclick = async () => {
    const [entry] = entries;
    if (!entry) return;
    view.disabled = true;
    try {
      if (entry.retry) {
        await entry.retry();
        return;
      }
      await api.navigate.openThread(entry.id);
      remove(entry);
    } catch {
      failed = entry;
      paint();
    } finally {
      view.disabled = false;
    }
  };
  const off = api.onLocaleChange?.(paint);
  return {
    show(list) {
      entries = list;
      paint();
      for (const entry of entries) {
        if (entry.retry || wait.has(entry.code) || entry.shown) continue;
        const background = () => document.hidden || !document.hasFocus();
        if (!window.__CODEXHOST_DESKTOP_SHELL__) continue;
        if (!background()) {
          entry.shown = true;
          continue;
        }
        void deliver(
          window.__codexhostNotifications,
          entry,
          t,
          () =>
            !disposed &&
            !api.signal.aborted &&
            entries.includes(entry) &&
            background(),
          acks,
        );
      }
    },
    dispose() {
      disposed = true;
      off?.();
      mount.dispose();
    },
  };
}
