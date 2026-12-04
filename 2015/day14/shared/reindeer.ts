const REINDEER_LINE_PATTERN =
  /^([A-Za-z0-9_-]+)\s+can fly\s+(\d+)\s+km\/s for\s+(\d+)\s+seconds, but then must rest for\s+(\d+)\s+seconds\.$/;

function assertPositiveInt(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${value}`);
  }
}

/** Immutable reindeer flight/rest specification with O(1) distance and flight-state queries. */
export class Reindeer {
  constructor(
    readonly name: string,
    readonly speedKmPerSec: number,
    readonly flySeconds: number,
    readonly restSeconds: number,
  ) {
    if (name.trim().length === 0) {
      throw new Error('Reindeer name must be non-empty');
    }
    assertPositiveInt(speedKmPerSec, 'speedKmPerSec');
    assertPositiveInt(flySeconds, 'flySeconds');
    assertPositiveInt(restSeconds, 'restSeconds');
    Object.freeze(this);
  }

  static parse(line: string): Reindeer {
    const match = REINDEER_LINE_PATTERN.exec(line.trim());
    if (match === null) {
      throw new Error(`Invalid reindeer specification: "${line.trim()}"`);
    }
    return new Reindeer(match[1]!, Number(match[2]), Number(match[3]), Number(match[4]));
  }

  get cycleSeconds(): number {
    return this.flySeconds + this.restSeconds;
  }

  get cycleDistanceKm(): number {
    return this.speedKmPerSec * this.flySeconds;
  }

  distanceAt(seconds: number): number {
    if (!Number.isInteger(seconds) || seconds < 0) {
      throw new RangeError(`seconds must be a non-negative integer, got ${seconds}`);
    }
    const fullCycles = Math.floor(seconds / this.cycleSeconds);
    const activeRemainder = Math.min(seconds % this.cycleSeconds, this.flySeconds);
    return fullCycles * this.cycleDistanceKm + activeRemainder * this.speedKmPerSec;
  }

  isFlyingDuring(second: number): boolean {
    assertPositiveInt(second, 'second');
    return (second - 1) % this.cycleSeconds < this.flySeconds;
  }
}

/** Parses newline-separated reindeer rules into a frozen roster without duplicate names. */
export function parseReindeerRoster(input: string): readonly Reindeer[] {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Input must contain at least one reindeer specification');
  }
  const seen = new Set<string>();
  const roster: Reindeer[] = [];
  for (const line of lines) {
    const deer = Reindeer.parse(line);
    if (seen.has(deer.name)) {
      throw new Error(`Duplicate reindeer name: "${deer.name}"`);
    }
    seen.add(deer.name);
    roster.push(deer);
  }
  return Object.freeze(roster);
}
