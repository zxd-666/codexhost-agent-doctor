import { codeBlock, shellInput } from "./code.mjs";
import { formatted } from "./details.mjs";
import { markdown } from "./markdown.mjs";
import { read } from "./source.mjs";

export function preview(row, data, sessionId, signal, t) {
  const detail = data.details.get(row.seq);
  const root = document.createElement("div");
  root.className = "ad-detail";
  function part(tag, text) {
    const n = document.createElement(tag);
    n.textContent = text;
    root.append(n);
    return n;
  }
  function action(label, run) {
    const button = part("button", t(label));
    button.className = "ad-more";
    button.type = "button";
    button.onclick = async () => {
      button.disabled = true;
      try {
        const replacement = await run();
        if (!signal.aborted) button.replaceWith(replacement);
      } catch {
        button.textContent = t("previewOnly");
      }
    };
  }
  function render(text, language) {
    return language == null ? markdown(text) : codeBlock(text, language);
  }
  function show(value, language) {
    const text = language != null ? value : formatted(value);
    if (!text?.trim()) return part("span", t("missing"));
    if (
      language == null &&
      (typeof value !== "string" ||
        text !== value ||
        (/^\s*[\[{]/.test(text) && /[\]}]\s*$/.test(text)))
    )
      language = "JSON";
    const first = render(text.slice(0, 16000), language);
    root.append(first);
    if (text.length > 16000)
      action("full", () => {
        first.remove();
        return render(text, language);
      });
  }
  function toolInput() {
    const shell = row.tool === "shell" && shellInput(detail.args);
    if (!shell) {
      const text = formatted(detail.args);
      return show(text, /^\s*[\[{]/.test(text) ? "JSON" : "");
    }
    const language =
      shell.command.match(/^(?:\/[^\s/]+)*\/(bash|zsh|sh)\s/)?.[1] ?? "Shell";
    show(shell.command, language);
    if (shell.directory) {
      part("b", t("directory"));
      part("code", shell.directory).className = "ad-directory";
    }
    if (shell.extra) {
      part("b", t("parameters"));
      show(shell.extra);
    }
  }
  const outputLanguage = row.tool === "shell" ? "Console" : undefined;
  function image(block) {
    const a = block.attachment;
    const type = a?.mediaType ?? block.mediaType;
    if (
      !/^image\/(png|jpeg|gif|webp)$/i.test(type) ||
      (!a?.attachmentId && !block.data)
    ) {
      part("span", t("image"));
      return;
    }
    action("loadImage", async () => {
      const { data } = a?.attachmentId
        ? await read(
            "session/attachment",
            { sessionId, attachmentId: a.attachmentId },
            signal,
          )
        : block;
      if (typeof data !== "string" || !data) throw Error("image");
      const img = document.createElement("img");
      img.alt = t("image");
      img.src = "data:" + type + ";base64," + data;
      await img.decode();
      return img;
    });
  }
  function content(blocks, fallback) {
    let shown = false;
    for (const [index, b] of blocks.entries()) {
      if (b.type === "image") image(b);
      else if (b.text.trim()) {
        const ref =
          Array.isArray(detail.previews) &&
          detail.previews.find((p) => p?.reference?.part === index)?.reference;
        if (
          ref &&
          ref.sessionId === sessionId &&
          ref.seq === detail.resultSeq &&
          ref.turn === data.turn
        ) {
          const first = render(b.text, outputLanguage);
          root.append(first);
          action("full", async () => {
            const result = await read("session/toolOutput", ref, signal);
            if (typeof result?.text !== "string") throw Error("unavailable");
            const full = render(result.text, outputLanguage);
            first.remove();
            return full;
          });
        } else show(b.text, outputLanguage);
      } else continue;
      shown = true;
    }
    if (!shown) part("span", t(fallback));
  }
  if (row.initial) part("span", t("initialSource")).className = "ad-muted";
  if (detail.content) content(detail.content, "missing");
  else if (detail.extra != null) show(detail.extra);
  else {
    part("b", [t("arguments"), detail.name].filter(Boolean).join(" · "));
    toolInput();
    const live = data.live?.get(detail.id);
    part("b", t(live ? "liveResult" : "result"));
    if (detail.result) content(detail.result, "noText");
    else if (live) show(live, outputLanguage);
    else part("span", t(data.active ? "waitingTool" : "unsettled"));
    if (detail.error && !detail.result?.some((b) => b.text === detail.error)) {
      part("b", t("errorDetail"));
      show(detail.error);
    }
  }
  return root;
}
