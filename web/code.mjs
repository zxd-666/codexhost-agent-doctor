// A shell command is already escaped once by the host's JSON envelope.
// Decode that envelope only. Backslashes in the actual script are significant.
export function shellInput(value) {
  let args = value;
  if (typeof args === "string") {
    try {
      args = JSON.parse(args);
    } catch {
      return { command: value };
    }
  }
  if (!args || typeof args !== "object" || Array.isArray(args)) return;
  const rest = { ...args };
  const key = ["command", "cmd"].find(
    (k) => typeof rest[k] === "string" && rest[k].trim(),
  );
  if (!key) return;
  const command = rest[key];
  delete rest[key];
  const dir = ["workdir", "cwd"].find(
    (k) => typeof rest[k] === "string" && rest[k],
  );
  const directory = dir ? rest[dir] : undefined;
  if (dir) delete rest[dir];
  return {
    command,
    directory,
    extra: Object.keys(rest).length ? rest : undefined,
  };
}

// Small lexical hints, never executable markup. Keep the exact text selectable.
const tokens =
  /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|(?:^|\s)(?:#|\/\/).*|\b(?:function|def|class|const|let|var|async|await|return|yield|if|then|else|elif|fi|for|in|of|do|done|while|try|catch|except|finally|import|export|from|with|as|new|raise|throw|echo|printf|cd|exit|true|false|null|True|False|None)\b|\$[\w]+|\b\d+(?:\.\d+)?\b/g;
function highlight(parent, line) {
  let start = 0;
  for (const match of line.matchAll(tokens)) {
    const word = match[0];
    const span = document.createElement("span");
    const end = match.index + word.length;
    const type = /^\s*(#|\/\/)/.test(word)
      ? "comment"
      : /^["'`]/.test(word)
        ? line[end] === ":"
          ? "key"
          : "string"
        : /^[\d$]/.test(word)
          ? "value"
          : "keyword";
    span.className = "ad-syntax-" + type;
    span.textContent = word;
    parent.append(line.slice(start, match.index), span);
    start = end;
  }
  parent.append(line.slice(start));
}

export function codeBlock(text, language = "") {
  const box = document.createElement("div");
  box.className = "ad-code";
  if (language !== "Console" && /^[\w+#.-]{1,24}$/.test(language)) {
    const title = document.createElement("span");
    title.className = "ad-code-title";
    title.textContent = language;
    box.append(title);
  }
  const pre = document.createElement("pre"),
    code = document.createElement("code");
  pre.append(code);
  box.append(pre);
  const lines = text.split("\n");
  // Large logs stay a single text node, even when all events are expanded.
  if (
    /^(?:text|plain|log|console)$/i.test(language) ||
    text.length > 16000 ||
    lines.length > 400
  ) {
    code.textContent = text;
    return box;
  }
  if (lines.length > 1) pre.className = "ad-numbered";
  for (const [i, line] of lines.entries()) {
    const row = document.createElement("span");
    row.className = "ad-code-line";
    row.dataset.line = String(i + 1);
    if (line.length > 1500) row.textContent = line;
    else highlight(row, line);
    if (i) code.append("\n");
    code.append(row);
  }
  return box;
}
