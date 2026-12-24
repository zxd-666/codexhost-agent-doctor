import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize, diagnose } from "../web/diagnose.mjs";
import { excerpts, handoff, translator } from "../web/recovery.mjs";
const t = translator("zh-CN");
const ev = (type, data) => ({ event: { type, time: 1000, data } });
const records = [
  ev("turn/start", { turn: 1 }),
  ev("user/message", { content: [{ type: "text", text: "wrong-turn" }] }),
  ev("turn/start", { turn: 2 }),
  ev("user/message", { content: [{ type: "text", text: "更新清单" }] }),
  ev("tool/call", {
    name: "edit",
    callId: "a",
    arguments: JSON.stringify({
      file_path: "/private/清单.md",
      text: "secret",
    }),
  }),
  ev("tool/result", { message: { toolCallId: "a", content: "secret" } }),
  ev("tool/call", { name: "bash", callId: "b", arguments: "secret" }),
  ev("tool/result", {
    message: { toolCallId: "b", isError: true, content: "secret" },
  }),
  ev("assistant/message", {
    message: { content: [{ type: "text", text: "secret" }] },
  }),
  ev("turn/end", { turn: 2, reason: { kind: "error", error: { code: 401 } } }),
];
test("Handoff retains the previous successful operation and the error separately", () => {
  const d = diagnose(summarize(records), {}, false);
  const text = handoff(d, t, 2000);
  assert.match(text, /最近正常返回 · 文件修改 · #1/);
  assert.match(text, /最近异常返回 · 终端命令 · #2/);
  assert.match(text, /登录状态/);
  assert.doesNotMatch(text, /secret|清单|wrong-turn|private|undefined/);
});
test("Opt-in adds current request and basenames only, never a different turn or raw output", () => {
  const text = excerpts(records, 2, t);
  assert.match(text, /更新清单/);
  assert.match(text, /清单.md/);
  assert.doesNotMatch(text, /secret|private|wrong-turn/);
  assert.throws(() => excerpts(records, 1, t), /turn/);
});
