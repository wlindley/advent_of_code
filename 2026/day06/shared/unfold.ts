import type { GridCoord, LightGraph } from './types';

function compareDistinctIds(a: string, b: string): number {
  return a < b ? -1 : 1;
}

/** Immutable N x N unfolded embedding of the airfield light wiring graph. */
export class UnfoldedLightGrid {
  readonly side: number;
  private readonly cells: readonly string[];
  private readonly coordsById: ReadonlyMap<string, GridCoord>;

  constructor(side: number, cells: readonly string[], coordsById: ReadonlyMap<string, GridCoord>) {
    this.side = side;
    this.cells = Object.freeze([...cells]);
    this.coordsById = coordsById;
    Object.freeze(this);
  }

  get size(): number {
    return this.cells.length;
  }

  get centerId(): string {
    if (this.side % 2 === 0) {
      throw new Error(`Even ${this.side}x${this.side} grid has no unique center light`);
    }
    const mid = (this.side - 1) >> 1;
    return this.at(mid, mid);
  }

  get corners(): readonly string[] {
    const last = this.side - 1;
    return Object.freeze([
      this.at(0, 0),
      this.at(0, last),
      this.at(last, 0),
      this.at(last, last),
    ]);
  }

  at(row: number, col: number): string {
    return this.cells[row * this.side + col]!;
  }

  positionOf(id: string): GridCoord | undefined {
    return this.coordsById.get(id);
  }

  rowIds(row: number): readonly string[] {
    const start = row * this.side;
    return Object.freeze(this.cells.slice(start, start + this.side));
  }

  colIds(col: number): readonly string[] {
    const result: string[] = [];
    for (let row = 0; row < this.side; row += 1) {
      result.push(this.at(row, col));
    }
    return Object.freeze(result);
  }
}

function findSortedCorners(graph: LightGraph): readonly string[] {
  const corners: string[] = [];
  for (const [id, neighbors] of graph) {
    if (neighbors.size === 2) {
      corners.push(id);
    }
  }
  if (corners.length !== 4) {
    throw new Error(`Square grid must have exactly 4 corners of degree 2, found ${corners.length}`);
  }
  corners.sort(compareDistinctIds);
  return corners;
}

function placeTopRow(
  graph: LightGraph,
  side: number,
  firstCorner: string,
  cells: string[],
  coordsById: Map<string, GridCoord>,
): void {
  const [rightNeighbor] = [...graph.get(firstCorner)!].sort(compareDistinctIds);
  cells[0] = firstCorner;
  coordsById.set(firstCorner, Object.freeze({ row: 0, col: 0 }));
  cells[1] = rightNeighbor!;
  coordsById.set(rightNeighbor!, Object.freeze({ row: 0, col: 1 }));

  for (let col = 2; col < side; col += 1) {
    const prev = cells[col - 1]!;
    const candidates: string[] = [];
    for (const next of graph.get(prev)!) {
      if (!coordsById.has(next) && graph.get(next)!.size <= 3) {
        candidates.push(next);
      }
    }
    if (candidates.length !== 1) {
      throw new Error(`Unable to trace unique top border light at column ${col}`);
    }
    const chosen = candidates[0]!;
    cells[col] = chosen;
    coordsById.set(chosen, Object.freeze({ row: 0, col }));
  }
}

function placeRemainingRows(
  graph: LightGraph,
  side: number,
  cells: string[],
  coordsById: Map<string, GridCoord>,
): void {
  for (let row = 1; row < side; row += 1) {
    const aboveFirst = cells[(row - 1) * side]!;
    const leftCandidates = [...graph.get(aboveFirst)!].filter((n) => !coordsById.has(n));
    if (leftCandidates.length !== 1) {
      throw new Error(`Unable to trace unique left border light at row ${row}`);
    }
    const firstInRow = leftCandidates[0]!;
    cells[row * side] = firstInRow;
    coordsById.set(firstInRow, Object.freeze({ row, col: 0 }));

    for (let col = 1; col < side; col += 1) {
      const above = cells[(row - 1) * side + col]!;
      const leftNeighbors = graph.get(cells[row * side + col - 1]!)!;
      const matches = [...graph.get(above)!].filter(
        (n) => !coordsById.has(n) && leftNeighbors.has(n),
      );
      if (matches.length !== 1) {
        throw new Error(`Unable to complete grid square at (${row}, ${col})`);
      }
      const chosen = matches[0]!;
      cells[row * side + col] = chosen;
      coordsById.set(chosen, Object.freeze({ row, col }));
    }
  }
}

function verifyOrthogonalAdjacency(
  graph: LightGraph,
  side: number,
  cells: readonly string[],
): void {
  for (let row = 0; row < side; row += 1) {
    for (let col = 0; col < side; col += 1) {
      const id = cells[row * side + col]!;
      const actual = graph.get(id)!;
      let expectedCount = 0;
      let allPresent = true;
      if (row > 0) { expectedCount += 1; allPresent = allPresent && actual.has(cells[(row - 1) * side + col]!); }
      if (row + 1 < side) { expectedCount += 1; allPresent = allPresent && actual.has(cells[(row + 1) * side + col]!); }
      if (col > 0) { expectedCount += 1; allPresent = allPresent && actual.has(cells[row * side + col - 1]!); }
      if (col + 1 < side) { expectedCount += 1; allPresent = allPresent && actual.has(cells[row * side + col + 1]!); }
      if (!allPresent || actual.size !== expectedCount) {
        throw new Error(`Grid wire mismatch detected at (${row}, ${col}) for light ${id}`);
      }
    }
  }
}

/** Deterministically unfolds an undirected square grid LightGraph into an UnfoldedLightGrid. */
export function unfoldSquareGrid(graph: LightGraph): UnfoldedLightGrid {
  const total = graph.size;
  const side = Math.round(Math.sqrt(total));
  if (side < 2 || side * side !== total) {
    throw new Error(`Light count ${total} cannot form a square grid of side >= 2`);
  }
  const corners = findSortedCorners(graph);
  const cells = new Array<string>(total);
  const coordsById = new Map<string, GridCoord>();

  placeTopRow(graph, side, corners[0]!, cells, coordsById);
  placeRemainingRows(graph, side, cells, coordsById);
  verifyOrthogonalAdjacency(graph, side, cells);

  return new UnfoldedLightGrid(side, cells, coordsById);
}
