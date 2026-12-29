import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isId, MAX_SAVED_CODE, readDiagramFields } from "./diagram-input.ts";

test("keeps only the known fields of a saved diagram", () => {
  assert.deepEqual(readDiagramFields({ title: " Login ", code: "flowchart LR", user_id: "someone else" }), { title: "Login", code: "flowchart LR" });
  assert.deepEqual(readDiagramFields({ shared: false }), { shared: false });
});

test("explains what is wrong with a diagram it can't save", () => {
  for (const bad of [null, [], "text", { title: "  " }, { title: "x".repeat(121) }, { code: "" }, { code: "x".repeat(MAX_SAVED_CODE + 1) }, { code: 5 }, { shared: "yes" }]) {
    assert.equal(typeof readDiagramFields(bad), "string");
  }
});

test("accepts only well-formed ids", () => {
  assert.equal(isId("3f2b8c1e-8a55-4f0e-9c0b-1d2e3f4a5b6c"), true);
  assert.equal(isId("1 or 1=1"), false);
});
