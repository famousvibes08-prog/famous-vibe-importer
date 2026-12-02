import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("./quality-score.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { scoreQuality } = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

test("excellent video quality receives five AI stars", () => {
  assert.equal(scoreQuality(true, "excellent"), 5);
});

test("good video quality receives four AI stars", () => {
  assert.equal(scoreQuality(true, "good"), 4);
});

test("fair video quality receives three AI stars", () => {
  assert.equal(scoreQuality(true, "fair"), 3);
});

test("poor video quality receives two AI stars", () => {
  assert.equal(scoreQuality(true, "poor"), 2);
});

test("unsafe video content receives one AI star regardless of visual quality", () => {
  assert.equal(scoreQuality(false, "excellent"), 1);
});