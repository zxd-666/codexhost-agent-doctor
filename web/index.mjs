import { recoveryDesk } from "./recovery.mjs";
import { createFeed } from "./feed.mjs";
import { registerMonitor } from "./monitor.mjs";
import { advice } from "./progress.mjs";
import { reader } from "./source.mjs";
import { duration } from "./diagnose.mjs";
import { labels } from "./labels.mjs";

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = "ad-" + cls;
  if (text != null) node.textContent = text;
  return node;
}
function button(cls, text, action) {
  const node = el("button", cls, text);
  node.type = "button";
  node.onclick = action;
  return node;
}
const clock = (time) =>
  time ? new Date(time).toTimeString().slice(0, 8) : "—";
const icon =
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h5l3-8 4 16 3-8h5"/></svg>';
const warnings = [
  "failed",
  "aborted",
  "blocked",
  "auth",
  "quota",
  "limited",
  "unconfirmed",
  "unknownEnd",
];

function createDrawer(api, container, session, t, recovery) {
  const dialog = el("dialog", "panel");
  dialog.setAttribute("aria-label", t("title"));
  const head = el("header", "head"),
    body = el("div", "body"),
    foot = el("footer", "foot");
  const close = button("close", "×", () => dialog.close());
  close.setAttribute("aria-label", t("close"));
  const refresh = button("refresh", t("refresh"), () => load(true));
  head.append(el("strong", null, t("title")), refresh, close);
  const checked = el("span", "muted");
  const copy = button("copy", t("copy"), async () => {
    try {
      await navigator.clipboard.writeText(report());
      copy.textContent = t("copied");
    } catch {
      copy.textContent = t("denied");
    }
    clearTimeout(feedback);
    feedback = setTimeout(() => {
      copy.textContent = t("copy");
    }, 1800);
  });
  copy.disabled = true;
  const restore = button("restore", t("scene"), () =>
    recovery.open(session.id, snapshot, updated, stale),
  );
  restore.disabled = !recovery.has(session.id);
  foot.append(checked, restore, copy);
  body.append(el("p", "muted", t("loading")));
  dialog.append(head, body, foot);
  container.append(dialog);
  const read = reader(session.id);
  let onlyIssues = false;
  let snapshot,
    updated,
    poll,
    tick,
    feedback,
    controller,
    limit = 40,
    stale = false;
  let live,
    elapsed,
    notice,
    visible = false,
    pendingReload = false;
  function timeSpent() {
    const d = snapshot;
    const until =
      d.finish ?? (d.active ? (stale ? updated : Date.now()) : null);
    return d.start && until ? duration(until - d.start) : "—";
  }
  function pageStatus() {
    const question = container.parentElement?.querySelector(
      "[data-composer-seat] [data-question-key]",
    );
    return question?.getClientRects().length ? t("pageWaiting") : "";
  }
  function hint() {
    return advice(snapshot, stale);
  }
  function liveText() {
    const d = snapshot;
    if (!d.active) return "";
    const now = stale ? updated : Date.now();
    if (d.state === "sleeping" && d.wake) {
      const remaining = d.wake - now;
      return (
        t("wake") +
        " " +
        clock(d.wake) +
        (remaining > 0
          ? " · " + t("remaining") + " " + duration(remaining)
          : "")
      );
    }
    const stage =
      d.state === "waitingTool" && d.observed && d.observed === d.last
        ? "growing"
        : d.stageAt &&
            d.stageAt === d.last &&
            d.stage !== d.state &&
            !["retrying", "approval", "question", "awaitingInput"].includes(
              d.state,
            )
          ? d.stage
          : null;
    return [
      stage && t(stage),
      d.last && now >= d.last
        ? t("silent") + " " + duration(now - d.last)
        : null,
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function eventText(row) {
    return [
      t(row.kind),
      row.tool && t(row.tool) + (row.number ? " #" + row.number : ""),
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function report() {
    const d = snapshot;
    return [
      t("title") + " · " + new Date(updated).toISOString(),
      [d.agent, t(d.state), ...(d.tools?.map(t) ?? [])]
        .filter(Boolean)
        .join(" · "),
      t("link") + " " + t(d.connection),
      t("elapsed") + " " + timeSpent(),
      t("last") + " " + clock(d.last),
      liveText(),
      pageStatus(),
      ...(d.rows.length
        ? [
            t("calls") +
              " " +
              d.calls +
              " · " +
              t("errors") +
              " " +
              d.errors +
              " · " +
              t("retries") +
              " " +
              d.retries,
          ]
        : []),
      hint() ? t(hint()) : "",
      t("timeline") + " · " + t("localTime") + " · " + t("order"),
      ...d.rows.map((row) => clock(row.at) + "  " + eventText(row)),
    ]
      .filter(Boolean)
      .join("\n");
  }
  function updateClock() {
    if (!snapshot || !visible) return;
    if (elapsed) elapsed.textContent = timeSpent();
    if (live) {
      const text = liveText();
      live.hidden = !text;
      live.textContent = text;
    }
    const warning = hint();
    const page = pageStatus();
    const note = [
      page,
      warning && !(page && warning === "respond") ? t(warning) : "",
    ]
      .filter(Boolean)
      .join(" ");
    notice.hidden = !note;
    if (notice.textContent !== note) notice.textContent = note;
  }
  function paint() {
    const d = snapshot;
    const scroll = body.scrollTop;
    const status = el("section", "summary");
    status.append(
      el(
        "div",
        "muted",
        [d.agent, t(d.active ? "current" : "latest")]
          .filter(Boolean)
          .join(" · "),
      ),
    );
    const title = el(
      "h2",
      warnings.includes(d.state) ? "issue" : "state",
      t(d.state),
    );
    status.append(title);
    if (d.tools?.length)
      status.append(el("div", "pending", d.tools.map(t).join(" · ")));
    live = el("div", "live");
    status.append(live);
    notice = el("p", "notice");
    notice.setAttribute("role", "status");
    status.append(notice);
    const stats = el("div", "stats");
    function metric(key, value) {
      const col = el("div", "metric"),
        val = el("b", null, value);
      col.append(el("span", "muted", t(key)), val);
      stats.append(col);
      return val;
    }
    elapsed = metric("elapsed", timeSpent());
    metric("last", clock(d.last));
    metric("link", t(d.connection));
    status.append(stats);
    body.replaceChildren(status);
    if (d.rows.length) {
      const totals = el("div", "totals");
      totals.append(el("span", "count", t("calls") + " " + d.calls));
      if (d.errors) {
        const filter = button(
          "filter",
          onlyIssues ? t("all") : t("errors") + " " + d.errors,
          () => {
            onlyIssues = !onlyIssues;
            limit = 40;
            paint();
            body.querySelector(".ad-filter")?.focus({ preventScroll: true });
          },
        );
        filter.title = t(onlyIssues ? "all" : "filter");
        filter.setAttribute("aria-pressed", String(onlyIssues));
        totals.append(filter);
      } else totals.append(el("span", "count", t("errors") + " 0"));
      totals.append(el("span", "count", t("retries") + " " + d.retries));
      status.append(totals);
      const header = el("div", "timeline");
      header.append(
        el("strong", null, t("timeline")),
        el("span", "muted", t("order")),
      );
      body.append(header);
      if (d.rows.some((r, i) => r.at && r.at === d.rows[i + 1]?.at))
        body.append(el("p", "note", t("noClock")));
      const list = el("ol", "list");
      const rows = onlyIssues
        ? d.rows.filter((r) => r.kind === "toolError" || r.kind === "unsettled")
        : d.rows;
      for (const row of rows.slice(0, limit)) {
        const item = el("li", "event");
        if (
          warnings.includes(row.kind) ||
          ["toolError", "unsettled"].includes(row.kind)
        )
          item.dataset.issue = "true";
        const time = el("time", null, clock(row.at));
        if (row.at) time.title = new Date(row.at).toLocaleString();
        item.append(time, el("span", null, eventText(row)));
        list.append(item);
      }
      body.append(list);
      if (limit < rows.length)
        body.append(
          button("more", t("older"), () => {
            limit += 60;
            paint();
          }),
        );
    }
    body.scrollTop = scroll;
    copy.disabled = false;
    restore.disabled = !d.rows.length && !recovery.has(session.id);
    checked.textContent = t("checked") + " " + clock(updated);
    updateClock();
  }
  async function load(force = false) {
    if (
      !visible ||
      document.hidden ||
      api.signal.aborted ||
      api.session.getActive()?.id !== session.id
    )
      return;
    if (controller) {
      pendingReload = true;
      return;
    }
    clearTimeout(poll);
    refresh.disabled = true;
    controller = new AbortController();
    const deadline = setTimeout(() => controller?.abort(), 10000);
    try {
      const running = api.session.getActive()?.running;
      const data = await read(running, controller.signal, force);
      if (
        !visible ||
        api.signal.aborted ||
        api.session.getActive()?.id !== session.id ||
        running !== api.session.getActive()?.running
      )
        return;
      if (snapshot?.start !== data.start || !data.errors) onlyIssues = false;
      if (snapshot?.start !== data.start) {
        limit = 40;
        body.scrollTop = 0;
      }
      const changed =
        force ||
        stale ||
        data.rows !== snapshot?.rows ||
        data.state !== snapshot?.state ||
        data.connection !== snapshot?.connection ||
        data.agent !== snapshot?.agent ||
        data.start !== snapshot?.start ||
        data.finish !== snapshot?.finish ||
        data.last !== snapshot?.last ||
        data.wake !== snapshot?.wake ||
        data.stage !== snapshot?.stage;
      snapshot = data;
      stale = false;
      updated = Date.now();
      if (changed) paint();
      else checked.textContent = t("checked") + " " + clock(updated);
    } catch {
      if (!visible) return;
      stale = true;
      if (snapshot) updateClock();
      else body.replaceChildren(el("p", "notice", t("offline")));
    } finally {
      clearTimeout(deadline);
      controller = undefined;
      refresh.disabled = false;
      if (visible && !document.hidden) {
        if (pendingReload) {
          pendingReload = false;
          load(true);
        } else if (
          api.session.getActive()?.running ||
          stale ||
          ["reconnecting", "disconnected"].includes(snapshot?.connection) ||
          snapshot?.state === "unconfirmed"
        )
          poll = setTimeout(() => load(), stale ? 10000 : 5000);
      }
    }
  }
  function stop() {
    visible = false;
    controller?.abort();
    clearInterval(tick);
    clearTimeout(poll);
    clearTimeout(feedback);
    pendingReload = false;
  }
  function visibility() {
    if (!visible) return;
    clearInterval(tick);
    if (document.hidden) {
      clearTimeout(poll);
    } else {
      tick = setInterval(updateClock, 1000);
      load(true);
    }
  }
  document.addEventListener("visibilitychange", visibility);
  dialog.onclick = (e) => {
    if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left)
      dialog.close();
  };
  dialog.onclose = () => {
    if (!dialog.open) stop();
  };
  return {
    show() {
      if (visible) return;
      visible = true;
      snapshot = null;
      copy.disabled = true;
      checked.textContent = "";
      body.replaceChildren(el("p", "muted", t("loading")));
      copy.textContent = t("copy");
      dialog.showModal();
      close.focus();
      visibility();
    },
    changed() {
      if (visible) load(true);
    },
    dispose() {
      stop();
      document.removeEventListener("visibilitychange", visibility);
      dialog.remove();
    },
  };
}

export function activate(api) {
  let current, mount, surface, drawer, lang, frame, running, dock;
  const size = new ResizeObserver(schedule);
  function clear() {
    drawer?.dispose();
    mount?.dispose();
    surface?.dispose();
    size.disconnect();
    dock = mount = surface = drawer = current = undefined;
  }
  function sync() {
    if (api.signal.aborted) return;
    const active = api.session.getActive();
    const locale =
      api.locale || document.documentElement.lang || navigator.language;
    const area = document.querySelector('[data-cx-region="conversation"]');
    if (!active || active.isBlank || !area || /AI\s*勿读/i.test(active.title)) {
      clear();
      return;
    }
    const t = labels(locale);
    if (
      current !== active.id ||
      lang !== locale ||
      surface?.container.parentElement !== area
    ) {
      clear();
      surface = api.dom.mount("conversation");
      if (!surface) return;
      surface.container.classList.add("ad-root", "ad-surface");
      current = active.id;
      lang = locale;
      running = active.running;
      drawer = createDrawer(api, surface.container, active, t, recovery);
    } else if (running !== active.running) {
      running = active.running;
      drawer.changed();
    }
    // A pending question can replace the composer without removing its DOM.
    const next = area.querySelector('[data-cx-region="composer-dock"]');
    if (dock !== next) {
      size.disconnect();
      dock = next;
      if (dock) size.observe(dock);
    }
    const target = dock?.getClientRects().length
      ? dock
      : area.querySelector("[data-conversation-header-corner]");
    if (mount && mount.container.parentElement === target) return;
    mount?.dispose();
    mount = target ? api.dom.mount(target, "prepend") : undefined;
    if (!mount) return;
    mount.container.classList.add("ad-root");
    const trigger = button("trigger", null, () => drawer.show());
    trigger.title = t("title");
    trigger.setAttribute("aria-label", t("title"));
    trigger.innerHTML = icon;
    mount.container.append(trigger);
  }
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        sync();
      });
  }
  const observer = new MutationObserver((changes) => {
    if (
      changes.some(
        (change) =>
          !surface?.container.contains(change.target) &&
          !mount?.container.contains(change.target),
      )
    )
      schedule();
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["lang"],
  });
  const recovery = recoveryDesk(api);
  const feed = createFeed(api, recovery);
  const unregister = registerMonitor(api, feed);
  const off = api.session.onChange(schedule);
  const offLocale = api.onLocaleChange?.(schedule);
  sync();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    unregister();
    feed.dispose();
    recovery.dispose();
    off();
    offLocale?.();
    clear();
  };
}
