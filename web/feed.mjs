import { scan, compareRows } from "./catalog.mjs";
import { reader } from "./source.mjs";
import { incidents, inspectStatus, alertView, receipts } from "./alerts.mjs";

// Share a single scan between the monitor and proactive checks, even with the panel closed.
export function createFeed(api, recovery) {
  const listeners = new Set(),
    readers = new Map();
  let acks;
  try {
    acks = receipts(window.localStorage);
  } catch {}
  let settings = "starting",
    settingsTimer,
    settingsRequest = 0,
    fullAt = 0;
  let healthAlert;
  function showHealth(code) {
    if (!healthAlert || healthAlert.code !== code)
      healthAlert = { code, retry: refresh };
    alerts?.show(healthAlert.dismissed ? [] : [healthAlert]);
  }
  let tree,
    poll,
    pending,
    again = false,
    disposed = false,
    enabled = false,
    snapshot = { health: settings },
    alerts,
    reconcile = incidents(acks);
  function needed() {
    return (
      !disposed &&
      !api.signal.aborted &&
      (enabled || listeners.size > 0) &&
      (!document.hidden ||
        (enabled && window.__CODEXHOST_DESKTOP_SHELL__ === true))
    );
  }
  function publish(state) {
    snapshot = { ...state, health: settings };
    for (const fn of listeners) fn(snapshot);
  }
  async function inspect(row, projection, signal) {
    let read = readers.get(row.id);
    if (!read) {
      read = reader(row.id, true);
      readers.set(row.id, read);
    }
    const data = await read(true, signal, false, projection);
    signal.throwIfAborted();
    inspectStatus(row, data, Date.now());
    if (data.active) row.diagnostic = data;
  }
  function schedule(ms) {
    clearTimeout(poll);
    if (needed()) poll = setTimeout(refresh, ms);
    else pending?.abort();
  }
  async function refresh() {
    if (settings === "settingsError") void loadSettings();
    if (!needed()) return;
    if (pending) {
      again = true;
      return;
    }
    clearTimeout(poll);
    const job = new AbortController();
    pending = job;
    const deadline = setTimeout(() => job.abort(), 15000);
    publish(
      snapshot.result?.short && listeners.size
        ? { loading: true }
        : { ...snapshot, loading: true },
    );
    try {
      const light =
        !listeners.size && !snapshot.failed && Date.now() - fullAt < 60000;
      const targets = light
        ? new Set(
            (snapshot.result?.rows ?? [])
              .filter((r) => r.active || r.group === "waiting")
              .map((r) => r.id),
          )
        : undefined;
      if (targets) {
        const id = api.session?.getActive()?.id;
        if (id && !id.startsWith("draft-")) targets.add(id);
        for (const [id, node] of Object.entries(tree?.nodes ?? {}))
          if (!node.archived && ["running", "waiting"].includes(node.status))
            targets.add(id);
      }
      const result = await scan(
        tree,
        job.signal,
        enabled ? inspect : undefined,
        targets,
      );
      if (!needed() || pending !== job) return;
      if (!result.short) fullAt = Date.now();
      if (result.short && listeners.size) {
        again = true;
        return;
      }
      const live = new Set(
        result.rows.filter((r) => r.active && !r.restricted).map((r) => r.id),
      );
      for (const id of readers.keys()) if (!live.has(id)) readers.delete(id);
      if (enabled) {
        const entries = reconcile(result.rows);
        if (result.rows.some((r) => r.candidate && r.group === "issues"))
          result.rows.sort(compareRows);
        recovery?.observe(result.rows);
        healthAlert = undefined;
        alerts.show(entries);
      }
      publish({ result, at: Date.now(), loading: false });
    } catch {
      if (needed() && pending === job) {
        if (snapshot.failed && enabled) showHealth("monitorDown");
        else alerts?.show([]);
        publish({ ...snapshot, loading: false, failed: true });
      }
    } finally {
      clearTimeout(deadline);
      if (pending === job) {
        pending = undefined;
        schedule(again ? 500 : 15000);
        again = false;
      }
    }
  }
  function configure(values) {
    if (disposed || api.signal.aborted) return;
    settingsRequest++;
    clearTimeout(settingsTimer);
    const enable = values?.alerts !== false;
    const status = enable ? "enabled" : "disabled";
    if (settings === status) return;
    settings = status;
    healthAlert = undefined;
    enabled = enable;
    pending?.abort();
    pending = undefined;
    again = false;
    fullAt = 0;
    readers.clear();
    recovery?.clear();
    reconcile = incidents(acks);
    alerts?.dispose();
    alerts = enabled ? alertView(api, acks, recovery) : undefined;
    publish({});
    schedule(0);
  }
  async function loadSettings() {
    const ticket = ++settingsRequest;
    clearTimeout(settingsTimer);
    const failed = () => {
      if (ticket !== settingsRequest || disposed || api.signal.aborted) return;
      settingsRequest++;
      clearTimeout(settingsTimer);
      if (settings === "settingsError") {
        alerts ??= alertView(api, acks, recovery);
        showHealth("settingsDown");
      }
      settings = "settingsError";
      publish(snapshot);
      settingsTimer = setTimeout(loadSettings, 10000);
    };
    settingsTimer = setTimeout(failed, 10000);
    try {
      const values = await api.storage.get();
      if (ticket === settingsRequest) configure(values);
    } catch {
      failed();
    }
  }
  const offSettings = api.storage.onChange(configure);
  void loadSettings();
  function resume() {
    if (settings === "settingsError") void loadSettings();
    fullAt = 0;
    schedule(0);
  }
  globalThis.window?.addEventListener?.("online", resume);
  globalThis.window?.addEventListener?.("pageshow", resume);
  function visibility() {
    alerts?.show([]);
    if (!document.hidden) fullAt = 0;
    schedule(0);
  }
  document.addEventListener("visibilitychange", visibility);
  let offTree;
  try {
    offTree = api.threads?.watchTree((value) => {
      tree = value;
      if (needed()) {
        if (pending) again = true;
        else schedule(500);
      }
    });
  } catch {
    tree = undefined;
  }
  return {
    refresh,
    subscribe(fn) {
      listeners.add(fn);
      fn(
        snapshot.result?.short ? { health: settings, loading: true } : snapshot,
      );
      if (!pending) schedule(0);
      return () => {
        listeners.delete(fn);
        if (!needed()) {
          clearTimeout(poll);
          pending?.abort();
          snapshot = { health: settings };
        }
      };
    },
    dispose() {
      disposed = true;
      clearTimeout(settingsTimer);
      clearTimeout(poll);
      pending?.abort();
      document.removeEventListener("visibilitychange", visibility);
      globalThis.window?.removeEventListener?.("online", resume);
      globalThis.window?.removeEventListener?.("pageshow", resume);
      offTree?.();
      offSettings();
      alerts?.dispose();
      listeners.clear();
      readers.clear();
    },
  };
}
