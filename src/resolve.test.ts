import assert from "node:assert/strict";
import test from "node:test";

import { defaultProviders, type Provider } from "./providers.ts";
import { resolveTarget } from "./resolve.ts";

const custom: Provider = {
  bang: "aw",
  name: "Arch Wiki",
  url: "https://wiki.archlinux.org/index.php?search=_PLACEHOLDER_",
};
const find = (bang: string) => [...defaultProviders, custom].find((item) => item.bang === bang);
const fallback = () => defaultProviders[1];
const target = (query: string) => resolveTarget(`?q=${encodeURIComponent(query)}`, find, fallback);

test("no query shows the configuration page", () => {
  assert.equal(resolveTarget("", find, fallback), null);
  assert.equal(resolveTarget("?q=", find, fallback), null);
  assert.equal(resolveTarget("?q=%20%20", find, fallback), null);
  assert.equal(resolveTarget("?other=1", find, fallback), null);
});

test("!cfg shows the configuration page", () => {
  assert.equal(target("!cfg"), null);
  assert.equal(target("!CFG anything"), null);
  assert.equal(target("anything !nope !cfg"), null);
});

test("a bang picks its provider, wherever it stands in the query", () => {
  assert.equal(target("!yt Angular"), "https://youtube.com/results?search_query=Angular");
  assert.equal(target("Angular !yt"), "https://youtube.com/results?search_query=Angular");
  assert.equal(target("solid !GH signals"), "https://github.com/search?q=solid%20signals");
  assert.equal(target("!aw pacman"), "https://wiki.archlinux.org/index.php?search=pacman");
});

test("the form encoding of the address bar is decoded", () => {
  assert.equal(
    resolveTarget("?q=%21yt+hello+world", find, fallback),
    "https://youtube.com/results?search_query=hello%20world",
  );
});

test("no bang goes to the default provider", () => {
  assert.equal(target("hello world"), "https://duckduckgo.com/?q=hello%20world");
});

test("an unknown bang is part of the search", () => {
  assert.equal(target("css !important"), "https://duckduckgo.com/?q=css%20!important");
  assert.equal(target("!nope"), "https://duckduckgo.com/?q=!nope");
  assert.equal(
    target("css !important !mdn"),
    "https://developer.mozilla.org/en-US/search?q=css%20!important",
  );
});

test("search terms are encoded", () => {
  assert.equal(
    target("!gg c++ & $1 100%"),
    "https://google.com/search?q=c%2B%2B%20%26%20%241%20100%25",
  );
});

test("a bang without terms opens the provider's site", () => {
  assert.equal(target("!yt"), "https://youtube.com");
  assert.equal(target("!aw  "), "https://wiki.archlinux.org");
});

test("a provider outside the web keeps its scheme", () => {
  const app: Provider = {
    bang: "ob",
    name: "Obsidian",
    url: "obsidian://search?query=_PLACEHOLDER_",
  };
  const findApp = () => app;

  assert.equal(resolveTarget("?q=!ob notes", findApp, fallback), "obsidian://search?query=notes");
});

test("a script URL is never followed", () => {
  const script = (url: string) => () => ({ bang: "x", name: "Script", url });
  const followed = (query: string, url: string) =>
    resolveTarget(`?q=${encodeURIComponent(query)}`, script(url), script(url));

  assert.equal(followed("!x 1", "JavaScript:alert(_PLACEHOLDER_)"), null);
  assert.equal(followed("1", "javascript:alert(_PLACEHOLDER_)"), null);
  assert.equal(followed("!x", "javascript:alert(1)//_PLACEHOLDER_"), null);

  // What a check of the text misses: the URL parser drops tabs, and the terms can complete the scheme.
  assert.equal(followed("!x 1", "java\tscript:alert(1)//_PLACEHOLDER_"), null);
  assert.equal(followed("!x t", "javascrip_PLACEHOLDER_:alert(1)"), null);
});
