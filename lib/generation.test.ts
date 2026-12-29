import { strict as assert } from "node:assert";
import { test } from "node:test";
import { MAX_CODE, userMessage } from "./generation.ts";

test("a fix request keeps a long problem list and a long drawing", () => {
  const problem = "Nucleus and Golgi overlap; ".repeat(50); // over the old 800-character limit
  const previousCode = `<svg>${"x".repeat(20_000)}</svg>`; // over the old 14,000-character limit
  const text = userMessage({ prompt: "a cell", previousCode, problem });
  assert.ok(text.includes(previousCode));
  assert.ok(text.includes(problem));
});

test("a drawing too long to send back still reports the problem", () => {
  const text = userMessage({ prompt: "a cell", previousCode: "x".repeat(MAX_CODE + 1), problem: "labels overlap" });
  assert.ok(text.includes("labels overlap"));
  assert.ok(text.includes("far fewer shapes"));
  assert.ok(text.length < 1000);
});

test("a follow-up change sends the current diagram, and a fix after it keeps the change", () => {
  const input = { prompt: "order flow", previousCode: "flowchart LR\n  A --> B", change: "add a refund step" };
  const edit = userMessage(input);
  assert.ok(edit.includes(input.previousCode) && edit.includes(input.change) && edit.includes("Make only this change"));
  const fix = userMessage({ ...input, problem: "Parse error on line 2" });
  assert.ok(fix.includes(input.change) && fix.includes("Parse error on line 2"));
});
