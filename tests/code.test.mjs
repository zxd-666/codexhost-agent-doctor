import { test } from "node:test";
import assert from "node:assert/strict";
import { shellInput } from "../web/code.mjs";

test("Decode the command envelope once, keeping shell escapes and nested code", () => {
  const command =
    "/bin/zsh -lc \"python3 - <<'PY'\nif True:\n    print('a\\nb')\nPY\n\"";
  const args = { command, workdir: "/tmp/示例 项目", timeout: 10 };
  assert.deepEqual(shellInput(JSON.stringify(args)), {
    command,
    directory: args.workdir,
    extra: { timeout: 10 },
  });
  assert.deepEqual(shellInput(args), shellInput(JSON.stringify(args)));
  assert.equal(args.workdir, "/tmp/示例 项目");
});
test("Preserve extra parameters and leave unrecognized command structures intact", () => {
  assert.deepEqual(
    shellInput({ cmd: "pwd", cwd: "/work", env: { DEBUG: 1 } }),
    { command: "pwd", directory: "/work", extra: { env: { DEBUG: 1 } } },
  );
  assert.equal(shellInput({ command: ["sh", "-c", "pwd"] }), undefined);
  assert.equal(shellInput("printf '\\n'").command, "printf '\\n'");
  assert.equal(shellInput(null), undefined);
});
