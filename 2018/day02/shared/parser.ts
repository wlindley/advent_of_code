import { BoxInventory } from './types';

/** Parses newline-delimited lowercase box IDs into an immutable BoxInventory. */
export function parseBoxInventory(raw: string): BoxInventory {
  const lines = raw.split(/[\r\n]+/);
  const ids: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length > 0) {
      ids.push(trimmed);
    }
  }
  return new BoxInventory(ids);
}
