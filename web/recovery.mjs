import { labels } from "./labels.mjs";
import { advice } from "./progress.mjs";
import { injected } from "./diagnose.mjs";
import { read } from "./source.mjs";

const words = {
  scene: ["任务现场", "Task snapshot"],
  copyScene: ["复制恢复上下文", "Copy handoff"],
  include: ["补入本轮需求和文件名", "Include request and filenames"],
  reviewText: [
    "复制前可直接编辑。补入的原文可能包含敏感信息，请先核对。",
    "Edit before copying. Check optional excerpts for sensitive information.",
  ],
  returnTo: ["返回原会话", "Return to session"],
  captured: ["记录于", "Captured"],
  prior: ["上次异常记录", "Previous incident"],
  reason: ["触发原因", "Reason"],
  next: ["恢复建议", "Next step"],
  lastOK: ["最近正常返回", "Latest normal return"],
  lastBad: ["最近异常返回", "Latest tool issue"],
  finished: ["工具正常返回次数", "Normal tool returns"],
  pending: ["仍待返回", "Pending tools"],
  request: ["本轮用户需求（节选）", "User request this turn (excerpt)"],
  files: ["涉及的文件名（需核对）", "Referenced files (verify changes)"],
  remaining: ["待核实事项", "To verify"],
  checkWork: [
    "对照原需求核对文件、测试和发布回执。仅继续未完成的步骤，避免重复执行。",
    "Check files, tests and delivery receipts against the request. Continue only unfinished steps.",
  ],
  caution: [
    "工具返回不代表交付完成。请先确认原任务是否仍在执行。",
    "Tool returns do not establish completion. Check whether the original task is still running.",
  ],
  notFound: [
    "本轮未找到可补入的需求或文件名。",
    "No request or filenames were available for this turn.",
  ],
  readError: [
    "未能确认同一轮记录，已保留当前现场。",
    "Could not verify the same turn. The snapshot is unchanged.",
  ],

  linkDown: ["会话连接中断", "Session disconnected"],
  answer: ["待回答", "Answer needed"],
  waiting: ["待处理", "Input needed"],
  hostFailure: ["宿主报错", "Host error"],
  interaction: ["交互异常", "Interaction error"],
  unavailable: ["Agent 不可用", "Agent unavailable"],
  resolve: [
    "先核对连接和当前轮次，确认原任务停止后再决定是否继续。",
    "Check the connection and active turn before deciding whether to resume.",
  ],
};
export function translator(lang) {
  const base = labels(lang),
    index = lang.toLowerCase().startsWith("zh") ? 0 : 1;
  return (key) => words[key]?.[index] ?? base(key);
}
const stamp = (n) => (n ? new Date(n).toLocaleString() : "—");
export function handoff(data, t, at, stale = false) {
  const tool = (r) =>
    [r.tool && t(r.tool), r.number && "#" + r.number, stamp(r.at)]
      .filter(Boolean)
      .join(" · ");
  const note = advice(data, stale, at);
  const hint = note || (data.active ? "caution" : "checkWork");
  return [
    [t("scene"), data.agent, t("captured") + " " + stamp(at)]
      .filter(Boolean)
      .join(" · "),
    [t(data.state), t("link") + " " + t(data.connection)].join(" · "),
    data.last && t("last") + " " + stamp(data.last),
    data.calls != null &&
      [
        t("calls") + " " + data.calls,
        t("finished") + " " + data.returned,
        t("errors") + " " + data.errors,
        t("retries") + " " + data.retries,
      ].join(" · "),
    data.lastSuccess && t("lastOK") + " · " + tool(data.lastSuccess),
    data.lastFailure && t("lastBad") + " · " + tool(data.lastFailure),
    data.tools?.length && t("pending") + " · " + data.tools.map(t).join(", "),
    "",
    t("next"),
    t(hint),
    hint !== "checkWork" && t("checkWork"),
    data.active && hint !== "caution" && t("caution"),
    "",
    t("remaining") + " — ",
  ]
    .filter((line) => line === "" || !!line)
    .join("\n");
}

// Explicit preview only. Never carry tool arguments, raw paths, assistant text or tool outputs forward.
export function excerpts(records, turn, t) {
  const events = records.map((r) => r.event);
  const first = events.findLastIndex((e) => e.type === "turn/start");
  if (first < 0 || events[first].data?.turn !== turn) throw Error("turn");
  const names = new Set(),
    requests = [];
  function filename(path) {
    if (typeof path !== "string" || /AI\s*勿读/i.test(path) || names.size >= 20)
      return;
    const name = path.split(/[\\/]/).pop()?.trim();
    if (name && name.length <= 160 && !/[\r\n]/.test(name)) names.add(name);
  }
  for (const event of events.slice(first + 1)) {
    const d = event.data ?? {};
    if (d.turn != null && d.turn !== turn) continue;
    if (event.type === "turn/end") break;
    if (
      event.type === "user/message" &&
      !injected(d) &&
      Array.isArray(d.content)
    ) {
      for (const b of d.content)
        if (b.type === "text" && typeof b.text === "string" && b.text.trim())
          requests.push(b.text.trim());
    }
    if (event.type === "workspace/changes" && Array.isArray(d.changes))
      for (const c of d.changes) filename(c?.path);
    if (
      event.type === "tool/call" &&
      ["apply_patch", "fileChange", "write", "edit"].includes(d.name)
    ) {
      let a = d.arguments;
      if (typeof a === "string")
        try {
          a = JSON.parse(a);
        } catch {
          continue;
        }
      filename(a?.file_path ?? a?.path);
      if (Array.isArray(a?.changes))
        for (const c of a.changes) filename(c?.path);
    }
  }
  const text = requests.join("\n");
  return [
    text &&
      t("request") +
        "\n" +
        (text.length > 1600 ? text.slice(0, 1600) + "…" : text),
    names.size ? t("files") + "\n" + [...names].join(", ") : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
export function recoveryDesk(api) {
  const saved = new Map(),
    recent = new Map();
  let close;
  const locale = () =>
    api.locale || document.documentElement.lang || navigator.language;
  function observe(rows) {
    const liveIds = new Set(
      rows.filter((r) => r.active && !r.restricted).map((r) => r.id),
    );
    for (const id of recent.keys()) if (!liveIds.has(id)) recent.delete(id);
    for (const r of rows) {
      if (r.diagnostic && r.turn != null)
        recent.set(r.id, { turn: r.turn, data: r.diagnostic });
      if (r.restricted) {
        saved.delete(r.id);
        continue;
      }
      if (
        r.incomplete ||
        !["issues", "waiting"].includes(r.group) ||
        (!r.active && r.group !== "waiting")
      )
        continue;
      const prior = saved.get(r.id);
      if (prior?.code === r.status && prior.turn === r.turn) continue;
      const last = recent.get(r.id);
      const lost = ["disconnected", "reconnecting"].includes(r.status);
      const d =
        r.diagnostic ??
        (lost && last && r.turn === last.turn
          ? { ...last.data, connection: r.status }
          : undefined);
      saved.delete(r.id);
      saved.set(r.id, {
        turn: r.turn,
        code: r.status,
        at: Date.now(),
        data: d,
      });
      if (saved.size > 40) saved.delete(saved.keys().next().value);
    }
  }
  function open(id, data, at, stale = false) {
    close?.();
    const t = translator(locale()),
      prior = saved.get(id);
    if (!data?.rows?.length && !prior) return;
    const mount = api.dom.mount(document.body);
    const root = mount.container;
    root.classList.add("ad-root", "ad-surface");
    const dialog = document.createElement("dialog");
    dialog.className = "ad-panel ad-scene";
    dialog.setAttribute("aria-label", t("scene"));
    function part(tag, cls, text) {
      const n = document.createElement(tag);
      n.className = "ad-" + cls;
      if (text) n.textContent = text;
      return n;
    }
    const head = part("header", "head"),
      body = part("div", "body"),
      foot = part("footer", "foot");
    const editor = part("textarea", "handoff");
    editor.setAttribute("aria-label", t("scene"));
    editor.spellcheck = false;
    const incident = prior
      ? [
          t("prior") + " · " + stamp(prior.at),
          t("reason") + " · " + t("alert_" + prior.code),
          prior.data
            ? data?.turn === prior.data.turn && data?.seq === prior.data.seq
              ? ""
              : handoff(prior.data, t, prior.at)
            : t(
                ["waiting", "approval", "answer"].includes(prior.code)
                  ? "respond"
                  : "resolve",
              ),
        ].join("\n")
      : "";
    const live = data?.rows?.length ? handoff(data, t, at, stale) : "";
    editor.value = [live, incident].filter(Boolean).join("\n\n");
    const status = part("p", "note", t("reviewText"));
    status.setAttribute("role", "status");
    const source = live ? data : prior?.data;
    const exit = part("button", "close", "×");
    exit.setAttribute("aria-label", t("close"));
    const include = part("button", "include", t("include"));
    include.hidden = source?.turn == null || !Number.isSafeInteger(source?.seq);
    const back = part("button", "back", t("returnTo")),
      copy = part("button", "copy", t("copyScene"));
    head.append(part("strong", "heading", t("scene")), exit);
    body.append(editor, status, include);
    foot.append(back, copy);
    dialog.append(head, body, foot);
    root.append(dialog);
    const controller = new AbortController();
    const { signal } = controller;
    close = () => {
      if (signal.aborted) return;
      controller.abort();
      editor.value = "";
      dialog.close();
      mount.dispose();
      close = undefined;
    };
    dialog.onclose = close;
    exit.onclick = close;
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(editor.value);
        status.textContent = t("copied");
      } catch {
        status.textContent = t("denied");
        editor.select();
      }
    };
    back.onclick = async () => {
      try {
        if (api.session.getActive()?.id !== id)
          await api.navigate.openThread(id);
        if (!signal.aborted) {
          close();
          document.querySelector(".ad-panel:not(.ad-scene)[open]")?.close();
        }
      } catch {
        status.textContent = t("alertError");
      }
    };
    include.onclick = async () => {
      include.disabled = true;
      status.textContent = t("loading");
      try {
        const projection = await read(
          "session/projections",
          { sessionId: id },
          signal,
        );
        if (
          !projection.values ||
          /AI\s*勿读/i.test(projection.values.title) ||
          projection.asOfSeq < source.seq
        )
          throw Error("unavailable");
        const page = await read(
          "session/page",
          {
            address: { sessionId: id },
            throughSeq: source.seq,
            maxMessages: 1,
          },
          signal,
        );
        signal.throwIfAborted();
        if (page.records.some((r) => r.event?.seq > source.seq))
          throw Error("mismatch");
        const text = excerpts(page.records, source.turn, t);
        if (text) editor.value = text + "\n\n" + editor.value;
        status.textContent = t(text ? "reviewText" : "notFound");
        include.hidden = true;
      } catch {
        include.disabled = false;
        status.textContent = t("readError");
      }
    };
    dialog.showModal();
    exit.focus();
  }
  return {
    observe,
    open,
    has: (id) => saved.has(id),
    clear: () => {
      saved.clear();
      recent.clear();
    },
    dispose() {
      close?.();
      saved.clear();
      recent.clear();
    },
  };
}
