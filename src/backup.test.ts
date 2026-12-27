import assert from "node:assert/strict";
import test from "node:test";

import { parseBackup, serializeBackup, type Backup } from "./backup.ts";

const backup: Backup = {
  defaultBang: "dd",
  customProviders: [
    {
      bang: "aw",
      name: "Arch Wiki",
      url: "https://wiki.archlinux.org/index.php?search=_PLACEHOLDER_",
    },
    { bang: "crates", name: "crates.io", url: "https://crates.io/search?q=_PLACEHOLDER_" },
  ],
};
const isReserved = (bang: string) => bang === "yt" || bang === "cfg";
const parse = (value: unknown) => parseBackup(JSON.stringify(value), isReserved);

test("an exported backup is read back as it was", () => {
  assert.deepEqual(parseBackup(serializeBackup(backup), isReserved), backup);
});

test("providers are normalized on the way in", () => {
  const [first] = backup.customProviders;
  const read = parse({ defaultBang: "aw", customProviders: [{ ...first, bang: "!AW" }] });
  assert.deepEqual(read, { defaultBang: "aw", customProviders: [first] });
});

test("text that is not a backup is refused", () => {
  assert.equal(parseBackup("not json", isReserved), null);
  assert.equal(parse(null), null);
  assert.equal(parse([]), null);
  assert.equal(parse({ customProviders: [] }), null);
  assert.equal(parse({ defaultBang: "dd", customProviders: "none" }), null);
  assert.equal(parse({ defaultBang: "dd", customProviders: [{ bang: "aw" }] }), null);
});

test("a backup with a provider that could not be added by hand is refused", () => {
  const [first, second] = backup.customProviders;
  const withProviders = (customProviders: unknown[]) =>
    parse({ defaultBang: "dd", customProviders });

  assert.equal(withProviders([{ ...first, bang: "yt" }]), null);
  assert.equal(withProviders([first, { ...second, bang: "aw" }]), null);
  assert.equal(withProviders([{ ...first, url: "javascript:alert(_PLACEHOLDER_)" }]), null);
  assert.equal(withProviders([{ ...first, name: " " }]), null);
});
