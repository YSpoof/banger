// The configuration page. Its markup is in index.html; saved settings are read
// from storage on every render, so there is no second copy of them to keep in step.
import { parseBackup, serializeBackup, type Backup } from "./backup.ts";
import { matchesFilter } from "./filter.ts";
import { isPortuguese, messages, staticEn } from "./i18n.ts";
import { defaultProviders, isReserved, PLACEHOLDER, type Provider } from "./providers.ts";
import {
  customProviders,
  defaultProvider,
  findProvider,
  removeCustomProvider,
  saveCustomProvider,
  saveCustomProviders,
  saveDefaultProvider,
} from "./settings.ts";
import { normalizeProvider, validateProvider, type ProviderErrors } from "./validate.ts";

const BACKUP_FILE = "banger.json";
const BACKUP_MAX_BYTES = 1_000_000;
const TOAST_MS = 4000;
const FIELDS = ["name", "bang", "url"] as const;

const t = messages(navigator.language);

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const hasErrors = (provider: Provider, isTaken: (bang: string) => boolean) =>
  Object.keys(validateProvider(provider, isTaken)).length > 0;

// ---- Toast ----

const toastBox = byId("toast");
let toastTimer = 0;

// A live region: it stays in the page, and is seen only while it has text.
const toast = (text: string) => {
  toastBox.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastBox.replaceChildren(), TOAST_MS);
};

// ---- The list of bangs ----

const filter = byId<HTMLInputElement>("filter");
const count = byId("count");
const noMatch = byId("noMatch");
const chips = byId("chips");

const setDefault = (provider: Provider) => {
  saveDefaultProvider(provider);
  render();
  // The chips were rebuilt: focus goes back to the one that was pressed.
  chips.querySelector<HTMLElement>(`[data-bang="${CSS.escape(provider.bang)}"]`)?.focus();
  toast(t.defaultSet(provider.name));
};

const chip = (provider: Provider, isDefault: boolean, isOwn: boolean) => {
  const button = el(
    "button",
    { className: "chip", type: "button", ariaPressed: String(isDefault) },
    el("code", {}, `!${provider.bang}`),
    " ",
    el("span", {}, provider.name),
  );
  if (isOwn) button.append(el("span", { className: "tag" }, t.own));
  if (isDefault) button.append(el("span", { className: "tag" }, t.isDefault));
  button.dataset.bang = provider.bang;
  button.onclick = () => setDefault(provider);
  return el("li", {}, button);
};

// ---- The person's own bangs ----

const ownList = byId("ownList");
const ownEmpty = byId("ownEmpty");
const addButton = byId("add");

const rowButton = (label: string, provider: Provider, act: (provider: Provider) => void) =>
  el(
    "button",
    {
      className: "btn",
      type: "button",
      ariaLabel: `${label} ${provider.name}`,
      onclick: () => act(provider),
    },
    label,
  );

const ownRow = (provider: Provider) =>
  el(
    "li",
    { className: "box own row" },
    el(
      "div",
      { className: "text" },
      el("code", {}, `!${provider.bang}`),
      el("span", {}, provider.name),
      el("span", { className: "address muted" }, provider.url),
    ),
    el(
      "div",
      { className: "row" },
      rowButton(t.edit, provider, openEditor),
      rowButton(t.remove, provider, askRemove),
    ),
  );

const render = () => {
  const own = customProviders();
  const current = defaultProvider().bang;
  const all = [...own, ...defaultProviders];
  const shown = all.filter((provider) => matchesFilter(provider, filter.value));

  count.textContent = t.count(shown.length, all.length);
  noMatch.textContent = t.noMatch(filter.value.trim());
  noMatch.hidden = shown.length > 0;
  chips.hidden = shown.length === 0;
  chips.replaceChildren(
    ...shown.map((provider) => chip(provider, provider.bang === current, own.includes(provider))),
  );

  ownList.replaceChildren(...own.map(ownRow));
  ownEmpty.hidden = own.length > 0;
};

// ---- Add and edit ----

const editor = byId<HTMLDialogElement>("editor");
const editorTitle = byId("editorTitle");
const editorSubmit = byId("editorSubmit");
const inputs = {
  name: byId<HTMLInputElement>("nameInput"),
  bang: byId<HTMLInputElement>("bangInput"),
  url: byId<HTMLInputElement>("urlInput"),
};
const errorTexts = { name: byId("nameError"), bang: byId("bangError"), url: byId("urlError") };

/** The bang of the provider being edited; undefined while one is added. */
let editing: string | undefined;

const showErrors = (errors: ProviderErrors) => {
  for (const field of FIELDS) {
    const error = errors[field];
    inputs[field].ariaInvalid = String(error !== undefined);
    errorTexts[field].textContent = error ? t.errors[error] : "";
  }
  const firstInvalid = FIELDS.find((field) => errors[field]);
  if (firstInvalid) inputs[firstInvalid].focus();
};

const draft = () =>
  normalizeProvider({
    name: inputs.name.value,
    bang: inputs.bang.value,
    url: inputs.url.value,
  });

const openEditor = (provider?: Provider) => {
  editing = provider?.bang;
  editorTitle.textContent = provider ? t.editTitle : t.addTitle;
  editorSubmit.textContent = provider ? t.editSubmit : t.addSubmit;
  for (const field of FIELDS) inputs[field].value = provider?.[field] ?? "";
  showErrors({});
  editor.showModal();
};

const saveDraft = () => {
  const provider = draft();
  const isTaken = (bang: string) =>
    isReserved(bang) || (bang !== editing && findProvider(bang) !== undefined);
  showErrors(validateProvider(provider, isTaken));
  if (hasErrors(provider, isTaken)) return;

  saveCustomProvider(provider, editing);
  editor.close();
  render();
  // The rows were rebuilt: focus goes to the edited one, or to the button that adds.
  const row = customProviders().findIndex((item) => item.bang === provider.bang);
  ((editing && ownList.children[row]?.querySelector("button")) || addButton).focus();
  toast(editing ? t.saved : t.added);
};

const testDraft = () => {
  const provider = draft();
  const { url: error } = validateProvider(provider, () => false);
  showErrors(error ? { url: error } : {});
  if (error) return;

  open(provider.url.replace(PLACEHOLDER, encodeURIComponent("Banger LZArt")), "_blank", "noopener");
};

// ---- Remove ----

const remover = byId<HTMLDialogElement>("remover");
let doomed: Provider | undefined;

const askRemove = (provider: Provider) => {
  doomed = provider;
  byId("removerTitle").textContent = t.removeTitle(provider.name);
  byId("removerText").textContent = t.removeText(provider.bang);
  remover.returnValue = "";
  remover.showModal();
};

const removeDoomed = () => {
  if (remover.returnValue !== "ok" || !doomed) return;

  removeCustomProvider(doomed.bang);
  render();
  addButton.focus();
  toast(t.removed);
};

// ---- Export and import ----

const importer = byId<HTMLDialogElement>("importer");
const importFile = byId<HTMLInputElement>("importFile");
let incoming: Backup | null = null;

const exportBackup = () => {
  const current = defaultProvider();
  const own = customProviders();
  const backup = {
    defaultBang: current.bang,
    // A default that an earlier version left without its provider is saved with it, when it can be imported.
    customProviders:
      findProvider(current.bang) || hasErrors(current, isReserved) ? own : [...own, current],
  };
  const file = new Blob([serializeBackup(backup)], { type: "application/json" });
  const link = el("a", { href: URL.createObjectURL(file), download: BACKUP_FILE });
  link.click();
  URL.revokeObjectURL(link.href);
};

const readBackup = async () => {
  const [file] = importFile.files ?? [];
  // Cleared, so that choosing the same file again is a change too.
  importFile.value = "";
  if (!file) return;

  incoming = file.size > BACKUP_MAX_BYTES ? null : parseBackup(await file.text(), isReserved);
  if (!incoming) return toast(t.importInvalid);

  const { defaultBang, customProviders: own } = incoming;
  const chosen = [...defaultProviders, ...own].find((provider) => provider.bang === defaultBang);
  byId("importerText").textContent = t.importSummary(
    file.name,
    own.length,
    (chosen ?? defaultProviders[0]).name,
  );
  importer.returnValue = "";
  importer.showModal();
};

const applyBackup = () => {
  if (importer.returnValue !== "ok" || !incoming) return;

  saveCustomProviders(incoming.customProviders);
  saveDefaultProvider(findProvider(incoming.defaultBang) ?? defaultProviders[0]);

  render();
  toast(t.imported);
};

// ---- Sections ----

const tabs = document.querySelectorAll<HTMLElement>(".tab");

const showSection = (panel: string) => {
  for (const tab of tabs) {
    const isShown = tab.getAttribute("aria-controls") === panel;
    tab.ariaCurrent = isShown ? "page" : null;
    byId(tab.getAttribute("aria-controls") ?? "").hidden = !isShown;
  }
};

// ---- Start ----

const translate = () => {
  byId<HTMLAnchorElement>("chromeGuide").href = t.chromeGuide;
  byId<HTMLAnchorElement>("firefoxGuide").href = t.firefoxGuide;
  filter.placeholder = filter.ariaLabel = t.filter;
  if (isPortuguese(navigator.language)) return;

  document.documentElement.lang = "en";
  for (const node of document.querySelectorAll<HTMLElement>("[data-t]")) {
    node.textContent = staticEn[node.dataset.t ?? ""];
  }
};

export const startPage = () => {
  translate();

  for (const tab of tabs) tab.onclick = () => showSection(tab.getAttribute("aria-controls") ?? "");
  // Who comes by !cfg has Banger set up already, and is here for the bangs.
  const isSetUp = new URLSearchParams(location.search).has("q");
  showSection(isSetUp ? "bangsPanel" : "setupPanel");

  const setupUrl = byId("setupUrl");
  // Narrow screens break the URL before its query, not in the middle of a word.
  setupUrl.append(`${location.origin}/`, el("wbr"), el("span", {}, "?q=%s"));
  const copySetupUrl = async () => {
    await navigator.clipboard.writeText(`${location.origin}/?q=%s`);
    toast(t.copied);
  };
  setupUrl.onclick = copySetupUrl;
  byId("copy").onclick = copySetupUrl;

  filter.oninput = render;
  addButton.onclick = () => openEditor();
  byId("export").onclick = exportBackup;
  byId("import").onclick = () => importFile.click();
  importFile.onchange = readBackup;

  byId("editorForm").onsubmit = (event) => {
    event.preventDefault();
    saveDraft();
  };
  byId("editorCancel").onclick = () => editor.close();
  byId("editorTest").onclick = testDraft;
  for (const field of FIELDS) {
    inputs[field].oninput = () => {
      inputs[field].ariaInvalid = "false";
      errorTexts[field].textContent = "";
    };
  }
  remover.onclose = removeDoomed;
  importer.onclose = applyBackup;

  render();
};
