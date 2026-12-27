export interface Provider {
  bang: string;
  name: string;
  url: string;
}

/** Marks where the search terms go in a provider URL. */
export const PLACEHOLDER = "_PLACEHOLDER_";

export const isProvider = (value: unknown): value is Provider => {
  if (typeof value !== "object" || value === null) return false;
  const { bang, name, url } = value as Record<string, unknown>;
  return typeof bang === "string" && typeof name === "string" && typeof url === "string";
};

/**
 * Whether a URL would run as script in this page instead of leaving it: never saved, never followed.
 * Asked of the browser's own parser, which ignores the tabs and line breaks a text check would trip on.
 */
export const isScriptUrl = (url: string): boolean => {
  try {
    return new URL(url).protocol === "javascript:";
  } catch {
    return false;
  }
};

export const defaultProviders: Provider[] = [
  { bang: "gg", name: "Google", url: `https://google.com/search?q=${PLACEHOLDER}` },
  { bang: "dd", name: "DuckDuckGo", url: `https://duckduckgo.com/?q=${PLACEHOLDER}` },
  { bang: "yt", name: "YouTube", url: `https://youtube.com/results?search_query=${PLACEHOLDER}` },
  { bang: "ytm", name: "YouTube Music", url: `https://music.youtube.com/search?q=${PLACEHOLDER}` },
  { bang: "gh", name: "GitHub", url: `https://github.com/search?q=${PLACEHOLDER}` },
  { bang: "npm", name: "npmx", url: `https://npmx.dev/search?q=${PLACEHOLDER}` },
  { bang: "ciu", name: "Can I Use", url: `https://caniuse.com/?search=${PLACEHOLDER}` },
  {
    bang: "mdn",
    name: "MDN Web Docs",
    url: `https://developer.mozilla.org/en-US/search?q=${PLACEHOLDER}`,
  },
  { bang: "so", name: "Stack Overflow", url: `https://stackoverflow.com/search?q=${PLACEHOLDER}` },
  {
    bang: "wk",
    name: "Wikipedia",
    url: `https://pt.wikipedia.org/w/index.php?search=${PLACEHOLDER}`,
  },
  { bang: "rd", name: "Reddit", url: `https://reddit.com/search?q=${PLACEHOLDER}` },
  { bang: "fb", name: "Facebook", url: `https://www.facebook.com/s.php?q=${PLACEHOLDER}` },
  { bang: "tt", name: "Twitter", url: `https://twitter.com/search?q=${PLACEHOLDER}` },
  { bang: "ct", name: "Comando Torrents", url: `https://comandotorrents.to/?s=${PLACEHOLDER}` },
  { bang: "pt", name: "Pirate Torrents", url: `https://thepiratetorrents.org/?s=${PLACEHOLDER}` },
  { bang: "igg", name: "IGG Games", url: `https://igg-games.com/?s=${PLACEHOLDER}` },
  { bang: "pcg", name: "PCGames Torrents", url: `https://pcgamestorrents.com/?s=${PLACEHOLDER}` },
];

/** A bang that a custom provider cannot have: `cfg`, or one that is built in. */
export const isReserved = (bang: string): boolean =>
  bang === "cfg" || defaultProviders.some((provider) => provider.bang === bang);
