import { alluriMandals } from "./alluriMandals";

export function getAlluriMandalOptions(_additionalMandals: Iterable<string | null | undefined> = []): string[] {
  return alluriMandals.map((mandal) => mandal.name);
}
