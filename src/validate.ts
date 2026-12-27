import { isScriptUrl, PLACEHOLDER, type Provider } from "./providers.ts";

export type FieldError = "empty" | "duplicate" | "invalidUrl";
export type ProviderErrors = Partial<Record<keyof Provider, FieldError>>;

/** The bang is kept lowercase, without "!" or spaces: the form a search is matched against. */
export const normalizeProvider = (input: Provider): Provider => ({
  bang: input.bang.replace(/[!\s]/g, "").toLowerCase(),
  name: input.name.trim(),
  url: input.url.trim(),
});

// Any scheme that leaves the page is fine: a site, or an app link such as obsidian://.
const isSearchUrl = (url: string) => {
  const sample = url.replace(PLACEHOLDER, "x");
  return url.includes(PLACEHOLDER) && URL.canParse(sample) && !isScriptUrl(sample);
};

/** Errors of a normalized provider, by field. None when it can be saved. */
export const validateProvider = (
  provider: Provider,
  isTaken: (bang: string) => boolean,
): ProviderErrors => {
  const errors: ProviderErrors = {};

  if (!provider.name) errors.name = "empty";
  if (!provider.bang) errors.bang = "empty";
  else if (isTaken(provider.bang)) errors.bang = "duplicate";
  if (!provider.url) errors.url = "empty";
  else if (!isSearchUrl(provider.url)) errors.url = "invalidUrl";

  return errors;
};
