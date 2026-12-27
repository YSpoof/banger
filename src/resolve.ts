import { isScriptUrl, PLACEHOLDER, type Provider } from "./providers.ts";

const BANG = /!(\S+)\s*/g;

/** The URL a search navigation (`?q=…`) is redirected to, or null to show the configuration page. */
export const resolveTarget = (
  search: string,
  find: (bang: string) => Provider | undefined,
  fallback: () => Provider,
): string | null => {
  const query = new URLSearchParams(search).get("q")?.trim();
  if (!query) return null;

  // The first bang that is known picks the provider and leaves the query.
  // Unknown ones (`css !important`) are part of the search.
  let provider: Provider | undefined;
  let terms = query;
  for (const [match, bang] of query.matchAll(BANG)) {
    if (bang.toLowerCase() === "cfg") return null;

    provider = find(bang.toLowerCase());
    if (provider) {
      terms = query.replace(match, "").trim();
      break;
    }
  }

  const template = (provider ?? fallback()).url;
  const url = terms ? template.replace(PLACEHOLDER, encodeURIComponent(terms)) : siteOf(template);

  return isScriptUrl(url) ? null : url;
};

/** A bang alone opens the provider's site: its URL up to the path. */
const siteOf = (url: string) => {
  const pathStart = url.indexOf("/", 8);
  return pathStart > -1 ? url.slice(0, pathStart) : url;
};
