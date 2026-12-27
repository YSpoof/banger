import assert from "node:assert/strict";
import test, { beforeEach } from "node:test";

import { defaultProviders, type Provider } from "./providers.ts";
import {
  customProviders,
  defaultProvider,
  findProvider,
  removeCustomProvider,
  saveCustomProvider,
  saveCustomProviders,
  saveDefaultProvider,
} from "./settings.ts";

const archWiki: Provider = {
  bang: "aw",
  name: "Arch Wiki",
  url: "https://wiki.archlinux.org/index.php?search=_PLACEHOLDER_",
};

const stored = new Map<string, string>();
globalThis.localStorage = {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => void stored.set(key, value),
} as Storage;

beforeEach(() => stored.clear());

test("without saved settings the first default provider is used", () => {
  assert.deepEqual(customProviders(), []);
  assert.equal(defaultProvider(), defaultProviders[0]);
});

test("saved settings are read back", () => {
  saveCustomProviders([archWiki]);
  saveDefaultProvider(archWiki);

  assert.deepEqual(findProvider("aw"), archWiki);
  assert.deepEqual(defaultProvider(), archWiki);
});

test("settings saved by earlier versions still load", () => {
  // Earlier versions saved the whole provider, with the URL it had then.
  stored.set(
    "defaultBang",
    JSON.stringify({ bang: "npm", name: "NPMJS", url: "https://old.example/?q=_PLACEHOLDER_" }),
  );
  assert.equal(
    defaultProvider(),
    defaultProviders.find((provider) => provider.bang === "npm"),
  );

  // They also kept a removed custom provider as the default.
  stored.set("defaultBang", JSON.stringify(archWiki));
  assert.deepEqual(defaultProvider(), archWiki);
});

test("unreadable settings fall back to the defaults", () => {
  stored.set("defaultBang", "{broken");
  stored.set("customProviders", "{broken");

  assert.deepEqual(customProviders(), []);
  assert.equal(defaultProvider(), defaultProviders[0]);
});

test("storage that holds something else is ignored, entry by entry", () => {
  for (const value of [{}, "text", 7, [null], [{ bang: "aw" }]]) {
    stored.set("customProviders", JSON.stringify(value));
    stored.set("defaultBang", JSON.stringify(value));

    assert.deepEqual(customProviders(), []);
    assert.equal(findProvider("aw"), undefined);
    assert.equal(defaultProvider(), defaultProviders[0]);
  }

  stored.set("customProviders", JSON.stringify([null, archWiki, { bang: 1 }]));
  assert.deepEqual(customProviders(), [archWiki]);
});

test("what earlier versions accepted but could never use is left out", () => {
  saveCustomProviders([
    { ...archWiki, bang: "yt" },
    { ...archWiki, bang: "cfg" },
    { ...archWiki, bang: "js", url: "javascript:alert(_PLACEHOLDER_)" },
    archWiki,
  ]);

  assert.deepEqual(customProviders(), [archWiki]);
  assert.equal(findProvider("yt")?.name, "YouTube");
});

test("the placeholder of the first versions is read as the current one", () => {
  const old = { ...archWiki, url: "https://wiki.archlinux.org/index.php?search={{ placeholder }}" };
  saveCustomProviders([old]);
  assert.deepEqual(customProviders(), [archWiki]);

  // As the default of a provider that is no longer saved, too.
  saveCustomProviders([]);
  saveDefaultProvider(old);
  assert.deepEqual(defaultProvider(), archWiki);
});

test("a provider is added at the end, or saved in the place of the one it replaces", () => {
  const crates: Provider = {
    bang: "crates",
    name: "crates.io",
    url: "https://crates.io/search?q=_PLACEHOLDER_",
  };
  saveCustomProvider(archWiki);
  saveCustomProvider(crates);
  assert.deepEqual(customProviders(), [archWiki, crates]);

  const renamed = { ...archWiki, bang: "arch" };
  saveCustomProvider(renamed, "aw");
  assert.deepEqual(customProviders(), [renamed, crates]);
});

test("the default follows the provider it points to", () => {
  saveCustomProvider(archWiki);
  saveDefaultProvider(archWiki);

  const renamed = { ...archWiki, bang: "arch" };
  saveCustomProvider(renamed, "aw");
  assert.deepEqual(defaultProvider(), renamed);

  removeCustomProvider("arch");
  assert.equal(defaultProvider(), defaultProviders[0]);
});

test("changing another provider leaves the default alone", () => {
  // A default whose provider an earlier version removed.
  saveDefaultProvider(archWiki);
  saveCustomProvider({ ...archWiki, bang: "other" });
  saveCustomProvider({ ...archWiki, bang: "other2" }, "other");
  removeCustomProvider("other2");

  assert.deepEqual(defaultProvider(), archWiki);
});
