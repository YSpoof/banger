import type { Provider } from "./providers.ts";

/** Whether a provider is shown for the text typed in the filter: part of its bang, with or without "!", or of its name. */
export const matchesFilter = ({ bang, name }: Provider, typed: string): boolean => {
  const text = typed.trim().toLowerCase().replace(/^!/, "");
  return bang.includes(text) || name.toLowerCase().includes(text);
};
