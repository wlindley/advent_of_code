import type { DistanceEdge } from './types';

export const MAX_CITIES = 20;

const EDGE_LINE_PATTERN = /^([A-Za-z0-9_-]+)\s+to\s+([A-Za-z0-9_-]+)\s*=\s*(\d+)$/;

function parseEdgeLine(line: string, lineNumber: number): DistanceEdge {
  const match = EDGE_LINE_PATTERN.exec(line);
  if (match === null) {
    throw new Error(`Malformed distance line at line ${lineNumber}: "${line}"`);
  }
  const from = match[1]!;
  const to = match[2]!;
  if (from === to) {
    throw new Error(`Self-loop on city "${from}" at line ${lineNumber}`);
  }
  return { from, to, distance: Number.parseInt(match[3]!, 10) };
}

function getOrAddCity(name: string, indexByCity: Map<string, number>, cities: string[]): number {
  const existing = indexByCity.get(name);
  if (existing !== undefined) return existing;
  if (cities.length >= MAX_CITIES) {
    throw new Error(`City count exceeds MAX_CITIES (${MAX_CITIES})`);
  }
  const index = cities.length;
  cities.push(name);
  indexByCity.set(name, index);
  return index;
}

function buildMatrix(
  edges: readonly DistanceEdge[],
  cities: readonly string[],
  indexByCity: Map<string, number>,
): number[] {
  const n = cities.length;
  const matrix = new Array<number>(n * n).fill(-1);
  for (let i = 0; i < n; i += 1) {
    matrix[i * n + i] = 0;
  }
  for (const edge of edges) {
    const u = indexByCity.get(edge.from)!;
    const v = indexByCity.get(edge.to)!;
    if (matrix[u * n + v] !== -1) {
      throw new Error(`Duplicate undirected edge between "${edge.from}" and "${edge.to}"`);
    }
    matrix[u * n + v] = edge.distance;
    matrix[v * n + u] = edge.distance;
  }
  return matrix;
}

function assertCompleteGraph(matrix: readonly number[], cities: readonly string[]): void {
  const n = cities.length;
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      if (matrix[i * n + j] === -1) {
        throw new Error(`Incomplete graph: missing edge between "${cities[i]}" and "${cities[j]}"`);
      }
    }
  }
}

function assertCityIndex(index: number, count: number, label: string): void {
  if (!Number.isInteger(index) || index < 0 || index >= count) {
    throw new RangeError(`${label} index ${index} out of bounds for ${count} cities`);
  }
}

/** Immutable complete undirected weighted graph of city-to-city distances. */
export class DistanceGraph {
  readonly cities: readonly string[];
  private readonly matrix: readonly number[];

  private constructor(cities: readonly string[], matrix: readonly number[]) {
    this.cities = Object.freeze([...cities]);
    this.matrix = Object.freeze([...matrix]);
    Object.freeze(this);
  }

  static parse(input: string): DistanceGraph {
    const rawLines = input.split(/\r?\n/);
    const parsedEdges: DistanceEdge[] = [];
    for (let i = 0; i < rawLines.length; i += 1) {
      const trimmed = rawLines[i]!.trim();
      if (trimmed.length > 0) parsedEdges.push(parseEdgeLine(trimmed, i + 1));
    }
    if (parsedEdges.length === 0) {
      throw new Error('Distance graph input cannot be empty');
    }
    const cities: string[] = [];
    const indexByCity = new Map<string, number>();
    for (const edge of parsedEdges) {
      getOrAddCity(edge.from, indexByCity, cities);
      getOrAddCity(edge.to, indexByCity, cities);
    }
    const matrix = buildMatrix(parsedEdges, cities, indexByCity);
    assertCompleteGraph(matrix, cities);
    return new DistanceGraph(cities, matrix);
  }

  get cityCount(): number {
    return this.cities.length;
  }

  get edgeCount(): number {
    return (this.cities.length * (this.cities.length - 1)) / 2;
  }

  get edges(): readonly DistanceEdge[] {
    const result: DistanceEdge[] = [];
    const n = this.cities.length;
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        result.push(
          Object.freeze({
            from: this.cities[i]!,
            to: this.cities[j]!,
            distance: this.matrix[i * n + j]!,
          }),
        );
      }
    }
    return Object.freeze(result);
  }

  distance(fromIndex: number, toIndex: number): number {
    const n = this.cities.length;
    assertCityIndex(fromIndex, n, 'fromIndex');
    assertCityIndex(toIndex, n, 'toIndex');
    return this.matrix[fromIndex * n + toIndex]!;
  }
}
