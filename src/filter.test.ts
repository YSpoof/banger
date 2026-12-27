import assert from "node:assert/strict";
import test from "node:test";

import { matchesFilter } from "./filter.ts";

const youtube = {
  bang: "yt",
  name: "YouTube",
  url: "https://youtube.com/results?search_query=_PLACEHOLDER_",
};

test("a provider matches by part of its bang or of its name", () => {
  assert.ok(matchesFilter(youtube, "yt"));
  assert.ok(matchesFilter(youtube, " Tube "));
  assert.ok(matchesFilter(youtube, ""));
  assert.ok(!matchesFilter(youtube, "xyz"));
});

test("the bang can be typed as the page shows it", () => {
  assert.ok(matchesFilter(youtube, "!yt"));
  assert.ok(matchesFilter(youtube, "!"));
});
