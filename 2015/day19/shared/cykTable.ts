import type { CompiledGrammar } from './grammar';

export const CYK_INF = 0x1fffffff;

export interface CykTable {
  readonly n: number;
  readonly rowBase: Int32Array;
  readonly bestCost: Int32Array;
  readonly bpRule: Int32Array;
  readonly bpSplit: Int32Array;
}

export interface SparseWorkTable extends CykTable {
  readonly cellHasAny: Uint8Array;
  readonly cellLeftSyms: number[][];
  readonly leftEndsFrom: number[][];
}

function buildRowBase(n: number): { readonly rowBase: Int32Array; readonly numCells: number } {
  const rowBase = new Int32Array(n + 1);
  let offset = 0;
  for (let len = 1; len <= n; len += 1) {
    rowBase[len] = offset;
    offset += n - len + 1;
  }
  return { rowBase, numCells: offset };
}

/** Allocates triangular-indexed sparse CYK DP tables with prefilled INF costs. */
export function createSparseTable(n: number, symCount: number): SparseWorkTable {
  const { rowBase, numCells } = buildRowBase(n);
  const totalSlots = numCells * symCount;
  return {
    n,
    rowBase,
    bestCost: new Int32Array(totalSlots).fill(CYK_INF),
    bpRule: new Int32Array(totalSlots).fill(-1),
    bpSplit: new Int32Array(totalSlots).fill(-1),
    cellHasAny: new Uint8Array(numCells),
    cellLeftSyms: Array.from({ length: numCells }, () => []),
    leftEndsFrom: Array.from({ length: n }, () => []),
  };
}

/** Registers a newly reachable symbol in the sparse cell and left-endpoint index. */
export function recordCellSymbol(
  table: SparseWorkTable,
  grammar: CompiledGrammar,
  cell: number,
  start: number,
  end: number,
  sym: number,
): void {
  table.cellHasAny[cell] = 1;
  if (grammar.hasLeftBinary[sym] === 1) {
    const leftList = table.cellLeftSyms[cell]!;
    if (leftList.length === 0) table.leftEndsFrom[start]!.push(end);
    leftList.push(sym);
  }
}
