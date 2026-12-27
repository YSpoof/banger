import assert from "node:assert/strict";
import test from "node:test";

import { normalizeProvider, validateProvider } from "./validate.ts";

const url = "https://wiki.archlinux.org/index.php?search=_PLACEHOLDER_";
const isTaken = (bang: string) => bang === "yt";

test("a provider is normalized to what a search is matched against", () => {
  assert.deepEqual(normalizeProvider({ bang: " !A W ", name: " Arch Wiki ", url: ` ${url} ` }), {
    bang: "aw",
    name: "Arch Wiki",
    url,
  });
});

test("a complete provider has no errors", () => {
  assert.deepEqual(validateProvider({ bang: "aw", name: "Arch Wiki", url }, isTaken), {});
});

test("every empty field is reported", () => {
  assert.deepEqual(validateProvider({ bang: "", name: "", url: "" }, isTaken), {
    bang: "empty",
    name: "empty",
    url: "empty",
  });
});

test("a bang in use is reported", () => {
  assert.deepEqual(validateProvider({ bang: "yt", name: "YouTube BR", url }, isTaken), {
    bang: "duplicate",
  });
});

test("the URL must hold the placeholder and leave the page", () => {
  const errors = (value: string) =>
    validateProvider({ bang: "aw", name: "Arch Wiki", url: value }, isTaken);

  assert.deepEqual(errors("https://youtube.com/results"), { url: "invalidUrl" });
  assert.deepEqual(errors("not a url _PLACEHOLDER_"), { url: "invalidUrl" });
  assert.deepEqual(errors("javascript:alert(_PLACEHOLDER_)"), { url: "invalidUrl" });
  assert.deepEqual(errors("java\tscript:alert(1)//_PLACEHOLDER_"), { url: "invalidUrl" });
  assert.deepEqual(errors("http://intranet/search/_PLACEHOLDER_"), {});
  assert.deepEqual(errors("obsidian://search?query=_PLACEHOLDER_"), {});
});
