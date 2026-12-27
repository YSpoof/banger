import { PLACEHOLDER } from "./providers.ts";
import type { FieldError } from "./validate.ts";

// Text that the page builds while it runs. Text that only sits in index.html is
// there in Portuguese, with its English in `staticEn`, by `data-t` key.
const pt = {
  chromeGuide:
    "https://support.google.com/chrome/answer/95426?hl=pt-BR&co=GENIE.Platform%3DDesktop&oco=1",
  firefoxGuide:
    "https://support.mozilla.org/pt-PT/kb/adicionar-ou-remover-motores-de-pesquisa-firefox#w_adicionar-um-motor-de-pesquisa-a-partir-da-barra-da-pesquisa",
  filter: "Filtrar bangs",
  isDefault: "padrão",
  own: "seu",
  edit: "Editar",
  remove: "Remover",
  count: (shown: number, total: number) =>
    shown === total ? `${total} bangs` : `${shown} de ${total}`,
  noMatch: (text: string) => `Nenhum bang corresponde a “${text}”.`,
  defaultSet: (name: string) => `Padrão: ${name}`,
  copied: "URL copiada",
  addTitle: "Adicionar bang",
  addSubmit: "Adicionar",
  editTitle: "Editar bang",
  editSubmit: "Salvar",
  errors: {
    empty: "Preencha todos os campos.",
    duplicate: "Este bang já existe.",
    invalidUrl: `URL inválida. Use ${PLACEHOLDER} no lugar da busca.`,
  } satisfies Record<FieldError, string>,
  added: "Bang adicionado",
  saved: "Bang salvo",
  removed: "Bang removido",
  removeTitle: (name: string) => `Remover ${name}?`,
  removeText: (bang: string) => `O bang !${bang} deixa de funcionar.`,
  importSummary: (file: string, count: number, defaultName: string) =>
    `${file}: ${count === 1 ? "1 bang personalizado" : `${count} bangs personalizados`}, padrão ${defaultName}. Substitui as configurações atuais.`,
  importInvalid: "Este arquivo não é um backup do Banger.",
  imported: "Configurações importadas",
};

const en: typeof pt = {
  chromeGuide: "https://support.google.com/chrome/answer/95426?hl=en&co=GENIE.Platform%3DDesktop",
  firefoxGuide: "https://support.mozilla.org/en-US/kb/add-or-remove-search-engine-firefox",
  filter: "Filter bangs",
  isDefault: "default",
  own: "yours",
  edit: "Edit",
  remove: "Remove",
  count: (shown, total) => (shown === total ? `${total} bangs` : `${shown} of ${total}`),
  noMatch: (text) => `No bang matches “${text}”.`,
  defaultSet: (name) => `Default: ${name}`,
  copied: "URL copied",
  addTitle: "Add bang",
  addSubmit: "Add",
  editTitle: "Edit bang",
  editSubmit: "Save",
  errors: {
    empty: "Fill in every field.",
    duplicate: "This bang already exists.",
    invalidUrl: `Invalid URL. Use ${PLACEHOLDER} in place of the search.`,
  },
  added: "Bang added",
  saved: "Bang saved",
  removed: "Bang removed",
  removeTitle: (name) => `Remove ${name}?`,
  removeText: (bang) => `The bang !${bang} stops working.`,
  importSummary: (file, count, defaultName) =>
    `${file}: ${count === 1 ? "1 custom bang" : `${count} custom bangs`}, default ${defaultName}. Replaces the current settings.`,
  importInvalid: "This file is not a Banger backup.",
  imported: "Settings imported",
};

/** English for the `data-t` elements of index.html. */
export const staticEn: Record<string, string> = {
  tagline: "Use bangs in any browser.",
  bangsTab: "Bangs",
  ownTab: "Your bangs",
  setupTab: "Setup",
  setup: "Set this URL as your browser's default search engine:",
  copy: "Copy",
  chromeGuide: "How to add it in Chrome",
  firefoxGuide: "How to add it in Firefox",
  usageType: "Then type",
  usageBang: "and the bang in the address bar:",
  usageExample: "searches Angular on YouTube.",
  usageDefault: "Without a bang, the search goes to the default engine.",
  usageCfg: "opens this page.",
  hint: "Click a bang to make it the default.",
  demoCaption: "Real speed, the video is not sped up.",
  ownEmpty: "No custom bangs yet.",
  add: "Add bang",
  export: "Export",
  import: "Import",
  madeBy: "Made by LZArt",
  name: "Name",
  urlHint: "is where the search goes.",
  cancel: "Cancel",
  test: "Test",
  remove: "Remove",
  importTitle: "Import settings?",
};

export const isPortuguese = (language: string) => language.toLowerCase().startsWith("pt");

/** The messages in the browser's language: Portuguese, or English for everyone else. */
export const messages = (language: string) => (isPortuguese(language) ? pt : en);
