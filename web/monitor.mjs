import baseCSS from "./zb-style.mjs";
import monitorCSS from "./monitor-style.mjs";
import { selectRows } from "./catalog.mjs";
import { duration } from "./diagnose.mjs";
import { labels } from "./labels.mjs";

const words = {
  starting: ["正在检查提醒设置", "Checking alerts"],
  settingsError: [
    "提醒设置读取失败，将自动重试",
    "Alert settings unavailable. Retrying automatically.",
  ],
  enabled: ["主动提醒已开启", "Alerts on"],
  disabled: ["主动提醒已关闭", "Alerts off"],
  checkFailed: ["检查失败", "Check failed"],
  limitedStatus: ["部分状态不可用", "Some statuses unavailable"],
  noProgress: ["90 秒未见进展", "No progress for 90s"],
  longTool: ["工具 3 分钟未见进展", "Tool quiet for 3 min"],
  longShell: ["命令 10 分钟未见进展", "Command quiet for 10 min"],
  retryLoop: ["连续重试", "Repeated retries"],
  title: ["运行监控", "Run Monitor"],
  all: ["全部会话", "Sessions"],
  waiting: ["待处理", "Waiting"],
  running: ["运行中", "Running"],
  issues: ["异常", "Issues"],
  idle: ["未运行", "Inactive"],
  refresh: ["刷新列表", "Refresh"],
  empty: [
    "暂无会话，开始新会话后再来查看。",
    "Start a session to see it here.",
  ],
  none: ["没有符合条件的会话", "No matching sessions"],
  reset: ["清除筛选", "Reset filters"],
  loading: ["正在读取会话…", "Reading sessions…"],
  error: [
    "无法获取会话列表，请检查连接后刷新。",
    "Check the connection and refresh to load sessions.",
  ],
  stale: [
    "刷新失败，保留上次结果。请检查连接。",
    "Refresh failed. Showing the last snapshot. Check your connection.",
  ],
  partial: [
    "部分状态暂不可用，列表可能不完整。",
    "Some status information is unavailable. The list may be incomplete.",
  ],
  query: ["搜索会话或目录", "Search sessions or folders"],
  folder: ["全部目录", "All folders"],
  agent: ["全部 Agent", "All agents"],
  since: ["不限时长", "Any duration"],
  five: ["运行满 5 分钟", "5 min or more"],
  thirty: ["运行满 30 分钟", "30 min or more"],
  hour: ["运行满 1 小时", "1 hour or more"],
  approval: ["待审批", "Approval"],
  answer: ["待回答", "Input needed"],
  hostFailure: ["宿主报错", "Host error"],
  blocked: ["宿主受阻", "Host blocked"],
  busy: ["忙碌", "Busy"],
  unavailable: ["Agent 不可用", "Unavailable"],
  interaction: ["交互异常", "Interaction issue"],
  closing: ["关闭中", "Closing"],
  child: ["子会话", "Child"],
  openError: [
    "未能打开会话，请刷新列表后重试。",
    "Could not open the session. Refresh and try again.",
  ],
  untitled: ["未命名会话", "Untitled session"],
  more: ["显示更多", "Show more"],
  updated: ["更新于", "Updated"],
  name: ["会话", "Conversation"],
  live: ["当前宿主", "Current Host"],
  changed: ["最近更新", "Updated"],
  elapsed: ["运行时长", "Elapsed"],
  noTime: ["未提供时长", "Duration unavailable"],
};
function create(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function btn(cls, text, action) {
  const n = create("button", cls, text);
  n.type = "button";
  n.onclick = action;
  return n;
}
function short(path) {
  return path.split(/[\\/]/).filter(Boolean).at(-1) || path;
}
const clock = (n) => new Date(n).toTimeString().slice(0, 8);
const title = { en: words.title[1], "zh-CN": words.title[0] };
const groups = ["all", "running", "waiting", "issues"];

function layout(root, lang, api, feed) {
  const zh = lang.toLowerCase().startsWith("zh");
  const common = labels(lang);
  const t = (k) => words[k]?.[zh ? 0 : 1] ?? common(k);
  const wrap = create("main", "adm-main");
  const header = create("header", "adm-head"),
    intro = create("div"),
    timing = create("p", "adm-muted");
  const refresh = btn("zb-btn zb-btn--primary", t("refresh"), () =>
    feed.refresh(),
  );
  intro.append(create("h1", "", t("title")), timing);
  header.append(intro, refresh);
  const nav = create("nav", "adm-counts");
  nav.setAttribute("aria-label", t("title"));
  const filters = create("div", "adm-controls");
  const query = create("input", "zb-input");
  query.type = "search";
  query.placeholder = t("query");
  query.setAttribute("aria-label", t("query"));
  const selects = ["folder", "agent", "since"].map((key) => {
    const n = create("select", "zb-select");
    n.setAttribute("aria-label", t(key));
    n.add(new Option(t(key), ""));
    return n;
  });
  const [folder, agent, since] = selects;
  for (const [key, n] of [
    ["five", 5],
    ["thirty", 30],
    ["hour", 60],
  ])
    since.add(new Option(t(key), String(n)));
  filters.append(query, ...selects);
  const notice = create("p", "adm-notice"),
    list = create("section", "adm-list");
  notice.setAttribute("role", "status");
  wrap.append(header, nav, filters, notice, list);
  root.replaceChildren(wrap);
  let group = "all",
    limit = 40,
    rows = [],
    updated = 0,
    warn = "",
    opening = false,
    health = "starting";
  const counters = groups.map((key) => {
    const count = create("strong");
    const button = btn("adm-stat", "", () => {
      group = key;
      resetList();
    });
    button.dataset.group = key;
    button.append(count, create("span", "", t(key)));
    nav.append(button);
    return { key, count, button };
  });
  const dates = new Intl.DateTimeFormat(zh ? "zh-CN" : "en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  function fill(select, values, isFolder) {
    const current = select.value;
    const ordered = [...new Set(values.filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, lang),
    );
    if (
      ordered.length === select.options.length - 1 &&
      ordered.every((v, i) => v === select.options[i + 1].value)
    )
      return;
    const names = ordered.map(short);
    select.length = 1;
    for (const v of ordered) {
      const name =
        isFolder && names.indexOf(short(v)) === names.lastIndexOf(short(v))
          ? short(v)
          : v;
      select.add(new Option(name, v));
    }
    select.value = ordered.includes(current) ? current : "";
  }
  function resetList() {
    limit = 40;
    render();
  }
  for (const n of selects) n.onchange = resetList;
  query.oninput = resetList;
  function message(key) {
    notice.hidden = !key;
    notice.textContent = key ? t(key) : "";
  }
  async function go(id) {
    if (opening) return;
    opening = true;
    try {
      await api.navigate.openThread(id);
    } catch {
      message("openError");
    } finally {
      ((opening = false), (health = "starting"));
    }
  }
  const timeText = (r, now) =>
    r.started
      ? duration(now - r.started)
      : r.updated
        ? dates.format(r.updated)
        : "—";
  function render() {
    const now = warn === "stale" ? updated : Date.now();
    const filtered = selectRows(
      rows,
      {
        group: "all",
        query: query.value,
        cwd: folder.value,
        agent: agent.value,
        minutes: Number(since.value),
      },
      now,
    );
    for (const { key, count, button } of counters) {
      count.textContent = updated
        ? key === "all"
          ? filtered.length
          : filtered.filter((r) => r.group === key).length
        : "—";
      button.setAttribute("aria-pressed", String(key === group));
    }
    message(warn);

    timing.textContent = [
      t(
        health === "settingsError"
          ? health
          : warn === "error" || warn === "stale"
            ? "checkFailed"
            : warn === "partial"
              ? "limitedStatus"
              : health,
      ),
      updated ? t("updated") + " " + clock(updated) : null,
    ]
      .filter(Boolean)
      .join(" · ");
    const active = root.getRootNode().activeElement;
    const focus = active?.dataset?.row;
    const matches =
      group === "all" ? filtered : filtered.filter((r) => r.group === group);
    const parts = document.createDocumentFragment();
    if (!matches.length) {
      const empty = create("div", "adm-empty");
      empty.append(
        create(
          "p",
          "",
          t(
            !updated
              ? warn
                ? "error"
                : "loading"
              : rows.length
                ? "none"
                : "empty",
          ),
        ),
      );
      if (updated && rows.length)
        empty.append(
          btn("zb-btn zb-btn--secondary", t("reset"), () => {
            group = "all";
            query.value = "";
            for (const n of selects) n.value = "";
            resetList();
            query.focus();
          }),
        );
      if (!updated && warn) notice.hidden = true;
      parts.append(empty);
    }
    for (const r of matches.slice(0, limit)) {
      const row = btn("adm-row", "", () => go(r.id));
      row.dataset.row = r.id;
      const name = create("span", "adm-description");
      const text = create("b", "", r.title || t("untitled"));
      text.title = text.textContent;
      const meta = create(
        "span",
        "adm-sub",
        [r.child ? t("child") : "", r.agent, r.cwd && short(r.cwd)]
          .filter(Boolean)
          .join(" · "),
      );
      meta.title = r.cwd;
      name.append(text, meta);
      const info = create("span", "adm-right");
      const status = create("span", "adm-state", t(r.status));
      status.dataset.group = r.group;
      const time = create(
        "span",
        "adm-sub",
        (r.started ? t("elapsed") : t("changed")) + " " + timeText(r, now),
      );
      if (r.started) time.dataset.start = String(r.started);
      info.append(status, time);
      row.append(name, info);
      parts.append(row);
    }
    if (matches.length > limit) {
      parts.append(
        btn("adm-more zb-btn zb-btn--ghost", t("more"), () => {
          const next = limit;
          limit += 40;
          render();
          list.querySelectorAll(".adm-row")[next]?.focus();
        }),
      );
    }
    list.replaceChildren(parts);
    if (focus)
      Array.from(list.children)
        .find((e) => e.dataset.row === focus)
        ?.focus({ preventScroll: true });
    else if (active?.classList.contains("adm-more"))
      list.querySelector(".adm-more")?.focus({ preventScroll: true });
  }
  render();
  const unsubscribe = feed.subscribe(
    ({ result, at, loading, failed, health: status }) => {
      health = status;
      refresh.disabled = loading;
      if (result && rows !== result.rows) {
        rows = result.rows;
        updated = at;
        fill(
          folder,
          rows.map((r) => r.cwd),
          true,
        );
        fill(
          agent,
          rows.map((r) => r.agent),
          false,
        );
      }
      warn = failed
        ? updated
          ? "stale"
          : "error"
        : result?.partial
          ? "partial"
          : "";
      if (!loading || !updated) render();
    },
  );
  const timer = setInterval(() => {
    if (document.hidden || warn === "stale") return;
    for (const n of list.querySelectorAll("[data-start]"))
      n.textContent =
        t("elapsed") + " " + duration(Date.now() - Number(n.dataset.start));
  }, 1000);
  return () => {
    unsubscribe();
    clearInterval(timer);
  };
}

export function registerMonitor(api, feed) {
  return api.panels.register({
    id: "monitor",
    title,
    placement: "main",
    render(container, signal) {
      const frame = create("div", "adm-frame");
      container.append(frame);
      const shadow = frame.attachShadow({ mode: "open" });
      const root = create("div", "adm-root");
      let dispose, lang;
      function sync() {
        const next =
          api.locale || document.documentElement.lang || navigator.language;
        if (next === lang || signal.aborted) return;
        dispose?.();
        lang = next;
        root.lang = lang;
        dispose = layout(root, lang, api, feed);
      }
      const observer = new MutationObserver(sync);
      // Web serves the declared stylesheet and ESM imports, not arbitrary CSS paths.
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(baseCSS + monitorCSS);
      shadow.adoptedStyleSheets = [sheet];
      shadow.append(root);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["lang"],
      });
      const off = api.onLocaleChange?.(sync);
      sync();
      return () => {
        off?.();
        observer.disconnect();
        dispose?.();
        frame.remove();
      };
    },
  });
}
