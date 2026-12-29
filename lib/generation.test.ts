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
