// Inlined at the top of <head> by vite.config.ts: a search leaves for its
// destination before the rest of the page is parsed, styled, or fetched.
import { resolveTarget } from "./resolve.ts";
import { defaultProvider, findProvider } from "./settings.ts";

const target = resolveTarget(location.search, findProvider, defaultProvider);

if (target) {
  // Nothing is painted while the destination loads; main.ts sees this and stays idle.
  document.documentElement.hidden = true;
  location.replace(target);
}
