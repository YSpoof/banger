import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { messages, staticEn } from "./i18n.ts";

test("every data-t element of index.html has its English, and nothing more", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const keys = new Set(Array.from(html.matchAll(/data-t="(\w+)"/g), ([, key]) => key));

  assert.deepEqual([...keys].sort(), Object.keys(staticEn).sort());
});

test("the language follows the browser", () => {
  assert.equal(messages("pt-BR").copied, "URL copiada");
  assert.equal(messages("PT").copied, "URL copiada");
  assert.equal(messages("en-US").copied, "URL copied");
  assert.equal(messages("de").copied, "URL copied");
});
