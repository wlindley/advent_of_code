import { MAX_HELD_KARP_NODES } from '../../../shared/core';

const HAPPINESS_LINE_PATTERN =
  /^([A-Za-z0-9_-]+)\s+would\s+(gain|lose)\s+(\d+)\s+happiness units by sitting next to\s+([A-Za-z0-9_-]+)\.$/;

interface DirectedHappinessEdge {
  readonly subject: string;
  readonly neighbor: string;
  readonly delta: number;
}

function parseLine(line: string, lineNumber: number): DirectedHappinessEdge {
  const match = HAPPINESS_LINE_PATTERN.exec(line);
  if (match === null) {
    throw new Error(`Malformed happiness line at line ${lineNumber}: "${line}"`);
  }
  const subject = match[1]!;
  const neighbor = match[4]!;
  if (subject === neighbor) {
    throw new Error(`Self-seating rule for guest "${subject}" at line ${lineNumber}`);
  }
  const magnitude = Number.parseInt(match[3]!, 10);
  const delta = match[2] === 'gain' ? magnitude : -magnitude;
  return { subject, neighbor, delta };
}

function parseEdges(input: string): readonly DirectedHappinessEdge[] {
  const rawLines = input.split(/\r?\n/);
  const edges: DirectedHappinessEdge[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    const trimmed = rawLines[i]!.trim();
    if (trimmed.length > 0) edges.push(parseLine(trimmed, i + 1));
  }
  if (edges.length === 0) {
    throw new Error('Seating graph input cannot be empty');
  }
  return edges;
}

function getOrAddGuest(name: string, indexByGuest: Map<string, number>, guests: string[]): number {
  const existing = indexByGuest.get(name);
  if (existing !== undefined) return existing;
  if (guests.length >= MAX_HELD_KARP_NODES) {
    throw new Error(`Guest count exceeds MAX_HELD_KARP_NODES (${MAX_HELD_KARP_NODES})`);
  }
  const index = guests.length;
  guests.push(name);
  indexByGuest.set(name, index);
  return index;
}

function buildDirectedMatrix(
  edges: readonly DirectedHappinessEdge[],
  guests: readonly string[],
  indexByGuest: Map<string, number>,
): number[] {
  const n = guests.length;
  const matrix = new Array<number>(n * n).fill(Number.NaN);
  for (let i = 0; i < n; i += 1) {
    matrix[i * n + i] = 0;
  }
  for (const edge of edges) {
    const u = indexByGuest.get(edge.subject)!;
    const v = indexByGuest.get(edge.neighbor)!;
    if (!Number.isNaN(matrix[u * n + v])) {
      throw new Error(`Duplicate directed pair "${edge.subject}" -> "${edge.neighbor}"`);
    }
    matrix[u * n + v] = edge.delta;
  }
  return matrix;
}

function assertCompleteDirectedGraph(matrix: readonly number[], guests: readonly string[]): void {
  const n = guests.length;
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      if (i !== j && Number.isNaN(matrix[i * n + j])) {
        throw new Error(`Incomplete seating graph: missing rule "${guests[i]}" -> "${guests[j]}"`);
      }
    }
  }
}

function assertGuestIndex(index: number, count: number, label: string): void {
  if (!Number.isInteger(index) || index < 0 || index >= count) {
    throw new RangeError(`${label} index ${index} out of bounds for ${count} guests`);
  }
}

/** Immutable complete directed happiness graph for circular dinner seating. */
export class SeatingGraph {
  readonly guests: readonly string[];
  private readonly directed: readonly number[];

  private constructor(guests: readonly string[], directed: readonly number[]) {
    this.guests = Object.freeze([...guests]);
    this.directed = Object.freeze([...directed]);
    Object.freeze(this);
  }

  static parse(input: string): SeatingGraph {
    const edges = parseEdges(input);
    const guests: string[] = [];
    const indexByGuest = new Map<string, number>();
    for (const edge of edges) {
      getOrAddGuest(edge.subject, indexByGuest, guests);
      getOrAddGuest(edge.neighbor, indexByGuest, guests);
    }
    if (guests.length < 3) {
      throw new Error(`Circular seating requires at least 3 guests, got ${guests.length}`);
    }
    const matrix = buildDirectedMatrix(edges, guests, indexByGuest);
    assertCompleteDirectedGraph(matrix, guests);
    return new SeatingGraph(guests, matrix);
  }

  get guestCount(): number {
    return this.guests.length;
  }

  directedDelta(subjectIdx: number, neighborIdx: number): number {
    const n = this.guests.length;
    assertGuestIndex(subjectIdx, n, 'subjectIdx');
    assertGuestIndex(neighborIdx, n, 'neighborIdx');
    return this.directed[subjectIdx * n + neighborIdx]!;
  }

  mutualHappiness(a: number, b: number): number {
    return this.directedDelta(a, b) + this.directedDelta(b, a);
  }

  withNeutralGuest(name: string): SeatingGraph {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      throw new Error('Neutral guest name cannot be empty');
    }
    if (this.guests.includes(trimmed)) {
      throw new Error(`Guest "${trimmed}" already exists in seating graph`);
    }
    const oldN = this.guests.length;
    if (oldN + 1 > MAX_HELD_KARP_NODES) {
      throw new Error(`Guest count exceeds MAX_HELD_KARP_NODES (${MAX_HELD_KARP_NODES})`);
    }
    const newN = oldN + 1;
    const matrix = new Array<number>(newN * newN).fill(0);
    for (let i = 0; i < oldN; i += 1) {
      for (let j = 0; j < oldN; j += 1) {
        matrix[i * newN + j] = this.directed[i * oldN + j]!;
      }
    }
    return new SeatingGraph([...this.guests, trimmed], matrix);
  }
}
