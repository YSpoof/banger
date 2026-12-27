import {
  defaultProviders,
  isProvider,
  isReserved,
  isScriptUrl,
  PLACEHOLDER,
  type Provider,
} from "./providers.ts";

// Keys and shapes are those of earlier versions: settings saved by them still load.
const CUSTOM_KEY = "customProviders";
const DEFAULT_KEY = "defaultBang";

const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};

// Versions before August 2026 marked the place of the search with another token.
const LEGACY_PLACEHOLDER = "{{ placeholder }}";

const upgraded = (provider: Provider): Provider => ({
  ...provider,
  url: provider.url.replace(LEGACY_PLACEHOLDER, PLACEHOLDER),
});

/**
 * The person's own providers. Whatever else the storage holds is left out, and so is what
 * earlier versions accepted but could never use or export: a reserved bang, a script URL.
 */
export const customProviders = (): Provider[] => {
  const saved = read(CUSTOM_KEY);
  if (!Array.isArray(saved)) return [];
  return saved
    .filter(isProvider)
    .filter((provider) => !isReserved(provider.bang) && !isScriptUrl(provider.url))
    .map(upgraded);
};

// The storage is read only for a bang that is not built in.
export const findProvider = (bang: string): Provider | undefined =>
  defaultProviders.find((provider) => provider.bang === bang) ??
  customProviders().find((provider) => provider.bang === bang);

export const defaultProvider = (): Provider => {
  const saved = read(DEFAULT_KEY);
  if (!isProvider(saved)) return defaultProviders[0];
  // The current provider of that bang wins. One that was removed by an earlier version keeps working as saved.
  return findProvider(saved.bang) ?? upgraded(saved);
};

export const saveCustomProviders = (providers: Provider[]) => {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(providers));
};

export const saveDefaultProvider = (provider: Provider) => {
  localStorage.setItem(DEFAULT_KEY, JSON.stringify(provider));
};

/** Adds a provider, or puts it in the place of the one saved under `replaced`. A default that changed stays the default. */
export const saveCustomProvider = (provider: Provider, replaced?: string) => {
  const own = customProviders();
  const place = own.findIndex((item) => item.bang === replaced);
  const wasDefault = place > -1 && defaultProvider().bang === replaced;

  saveCustomProviders(own.toSpliced(place > -1 ? place : own.length, 1, provider));
  if (wasDefault) saveDefaultProvider(provider);
};

/** Removes a provider. The default goes back to the first provider when it was the one removed. */
export const removeCustomProvider = (bang: string) => {
  const wasDefault = defaultProvider().bang === bang;

  saveCustomProviders(customProviders().filter((item) => item.bang !== bang));
  if (wasDefault) saveDefaultProvider(defaultProviders[0]);
};
