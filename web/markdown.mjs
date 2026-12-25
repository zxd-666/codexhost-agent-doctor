import { codeBlock } from "./code.mjs";

// Build an inert preview directly from text. Never parse HTML or load URLs
// embedded in messages, command output, or markdown images.
function node(tag, text) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  return n;
}
function inline(parent, text) {
  const tokens =
    /`([^`\n]+)`|\*\*([^*\n]+)\*\*|~~([^~\n]+)~~|\*([^*\n]+)\*|(!?)\[([^\[\]\n]*)\]\(([^\s)]+)\)/g;
  let start = 0;
  for (const m of text.matchAll(tokens)) {
    parent.append(text.slice(start, m.index));
    const [, code, strong, del, em, image, label, url] = m;
    if (url) {
      if (!image && /^https?:\/\//i.test(url)) {
        const link = node("a", label || url);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        parent.append(link);
      } else parent.append(label || url);
    } else
      parent.append(
        node(
          code ? "code" : strong ? "strong" : del ? "del" : "em",
          code ?? strong ?? del ?? em,
        ),
      );
    start = m.index + m[0].length;
  }
  parent.append(text.slice(start));
  return parent;
}
function cells(line) {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((s) => s.trim());
}

export function markdown(text) {
  const root = node("div");
  root.className = "ad-markdown";
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  let group;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    const heading = /^ {0,3}(#{1,6})\s+(.+)/.exec(line);
    const bullet = /^\s*([-+*]|\d+[.)])\s+(.+)/.exec(line);
    if (!line.trim()) group = null;
    else if (fence) {
      const code = [],
        mark = fence[1];
      while (++i < lines.length) {
        const end = lines[i].trim();
        if (end.startsWith(mark) && /^(?:`+|~+)$/.test(end)) break;
        code.push(lines[i]);
      }
      const language = line.slice(fence[0].length).trim().split(/\s+/)[0];
      root.append(codeBlock(code.join("\n"), language));
      group = null;
    } else if (heading) {
      root.append(inline(node("h" + heading[1].length), heading[2]));
      group = null;
    } else if (
      line.includes("|") &&
      lines[i + 1]?.includes("|") &&
      cells(lines[i + 1]).every((cell) => /^:?-{3,}:?$/.test(cell))
    ) {
      const scroll = node("div"),
        table = node("table");
      scroll.className = "ad-table";
      function appendRow(line, tag) {
        const tr = node("tr");
        for (const value of cells(line)) tr.append(inline(node(tag), value));
        table.append(tr);
      }
      appendRow(line, "th");
      i++;
      while (lines[i + 1]?.includes("|")) appendRow(lines[++i], "td");
      scroll.append(table);
      root.append(scroll);
      group = null;
    } else if (/^ {0,3}(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      root.append(node("hr"));
      group = null;
    } else {
      const quote = /^ {0,3}> ?/.exec(line);
      const tag = bullet
        ? /^\d/.test(bullet[1])
          ? "ol"
          : "ul"
        : quote
          ? "blockquote"
          : "p";
      if (group?.localName !== tag) {
        group = node(tag);
        if (tag === "ol") group.start = parseInt(bullet[1], 10);
        root.append(group);
      } else if (!bullet) group.append(node("br"));
      if (bullet) group.append(inline(node("li"), bullet[2]));
      else inline(group, quote ? line.slice(quote[0].length) : line);
    }
  }
  return root;
}
