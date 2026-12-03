import {
  selectTopK,
  tallyIdFrequencies,
  type FrequencyComparator,
  type IdFrequency,
} from './frequency';

/** Immutable collection of validated non-negative BigInt container IDs. */
export class ContainerInventory {
  private readonly _ids: readonly bigint[];

  constructor(ids: readonly bigint[]) {
    if (ids.length === 0) {
      throw new RangeError('Container inventory cannot be empty');
    }
    for (const id of ids) {
      if (id < 0n) {
        throw new RangeError(`Container ID must be non-negative, got ${id}`);
      }
    }
    this._ids = Object.freeze([...ids]);
    Object.freeze(this);
  }

  get ids(): readonly bigint[] {
    return this._ids;
  }

  get count(): number {
    return this._ids.length;
  }

  /** Tallies how many times each distinct container ID appears. */
  tallyFrequencies(): readonly IdFrequency[] {
    return tallyIdFrequencies(this._ids);
  }

  /** Selects the top `k` container IDs ranked by `comparator`. */
  selectTopFrequencies(k: number, comparator: FrequencyComparator): readonly IdFrequency[] {
    return selectTopK(this.tallyFrequencies(), k, comparator);
  }
}

/** Parses newline-delimited non-negative integer container IDs into a frozen inventory. */
export function parseContainerInventory(raw: string): ContainerInventory {
  const lines = raw.split(/\r?\n/);
  const ids: bigint[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    const trimmed = lines[index]!.trim();
    if (trimmed.length === 0) continue;
    if (!/^\d+$/.test(trimmed)) {
      throw new SyntaxError(`Invalid container ID on line ${index + 1}: "${trimmed}"`);
    }
    ids.push(BigInt(trimmed));
  }
  return new ContainerInventory(ids);
}
