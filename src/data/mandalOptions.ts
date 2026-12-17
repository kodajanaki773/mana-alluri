import { alluriMandals } from "./alluriMandals";

export function getAlluriMandalOptions(additionalMandals: Iterable<string | null | undefined> = []): string[] {
  const options = new Map<string, string>();

  for (const mandal of alluriMandals) {
    options.set(mandal.name.toLocaleLowerCase(), mandal.name);
  }

  for (const value of additionalMandals) {
    const name = value?.trim();
    if (!name) continue;
    const key = name.toLocaleLowerCase();
    if (!options.has(key)) options.set(key, name);
  }

  return Array.from(options.values());
}
