import { isProvider, type Provider } from "./providers.ts";
import { normalizeProvider, validateProvider } from "./validate.ts";

/** The settings as they are exported to and imported from a file. */
export interface Backup {
  defaultBang: string;
  customProviders: Provider[];
}

export const serializeBackup = (backup: Backup): string => JSON.stringify(backup, null, 2);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** The backup in a file's text, or null when any part of it could not be saved as it is. */
export const parseBackup = (text: string, isReserved: (bang: string) => boolean): Backup | null => {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(data) || typeof data.defaultBang !== "string") return null;
  if (!Array.isArray(data.customProviders)) return null;

  const customProviders: Provider[] = [];
  for (const item of data.customProviders) {
    if (!isProvider(item)) return null;
    const provider = normalizeProvider(item);

    const isTaken = (bang: string) =>
      isReserved(bang) || customProviders.some((other) => other.bang === bang);
    if (Object.keys(validateProvider(provider, isTaken)).length > 0) return null;

    customProviders.push(provider);
  }

  return { defaultBang: data.defaultBang, customProviders };
};
