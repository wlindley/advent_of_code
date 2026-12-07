import { Rational } from '../../../../shared/core';
import {
  createPoint,
  type LocationInstruction,
  type LocationManual,
  type Point2D,
} from '../../shared';
import {
  addCoeff,
  encodeComponentRows,
  extractConnectedComponent,
  NEG_ONE,
  type SparseRow,
} from './component';

/** Exact linear-system solution restricted to the connected component of `target`. */
export interface ComponentLinearSolution {
  readonly target: string;
  readonly targetPoint: Point2D;
  readonly integerPoints: ReadonlyMap<string, Point2D>;
  readonly componentInstructions: readonly LocationInstruction[];
}

function registerColRow(colToRows: Map<number, Set<SparseRow>>, col: number, row: SparseRow): void {
  let set = colToRows.get(col);
  if (set === undefined) {
    set = new Set<SparseRow>();
    colToRows.set(col, set);
  }
  set.add(row);
}

function eliminateKnownPivots(row: SparseRow, pivots: ReadonlyMap<number, SparseRow>): void {
  for (const pCol of Array.from(row.cols.keys()).filter((c) => pivots.has(c))) {
    const factor = row.cols.get(pCol)!;
    const piv = pivots.get(pCol)!;
    row.cols.delete(pCol);
    for (const [col, coeff] of piv.cols) {
      if (col !== pCol) addCoeff(row.cols, col, factor.mul(coeff).mul(NEG_ONE));
    }
    row.rx = row.rx.sub(factor.mul(piv.rx));
    row.ry = row.ry.sub(factor.mul(piv.ry));
  }
}

function normalizePivotRow(row: SparseRow, pCol: number): void {
  const pVal = row.cols.get(pCol)!;
  if (pVal.equals(Rational.ONE)) return;
  for (const [col, coeff] of row.cols) row.cols.set(col, coeff.div(pVal));
  row.rx = row.rx.div(pVal);
  row.ry = row.ry.div(pVal);
}

function backSubstituteRow(
  er: SparseRow,
  piv: SparseRow,
  pCol: number,
  colToRows: Map<number, Set<SparseRow>>,
): void {
  const factor = er.cols.get(pCol)!;
  er.cols.delete(pCol);
  for (const [col, coeff] of piv.cols) {
    if (col === pCol) continue;
    const prev = er.cols.get(col);
    const next = prev === undefined ? factor.mul(coeff).mul(NEG_ONE) : prev.sub(factor.mul(coeff));
    if (next.isZero) {
      er.cols.delete(col);
      colToRows.get(col)!.delete(er);
    } else {
      er.cols.set(col, next);
      registerColRow(colToRows, col, er);
    }
  }
  er.rx = er.rx.sub(factor.mul(piv.rx));
  er.ry = er.ry.sub(factor.mul(piv.ry));
}

function insertPivotRow(
  row: SparseRow,
  pivots: Map<number, SparseRow>,
  colToRows: Map<number, Set<SparseRow>>,
): void {
  eliminateKnownPivots(row, pivots);
  if (row.cols.size === 0) {
    if (!row.rx.isZero || !row.ry.isZero) throw new Error('Inconsistent location constraints');
    return;
  }
  const pCol = row.cols.keys().next().value!;
  normalizePivotRow(row, pCol);
  const affected = colToRows.get(pCol);
  if (affected !== undefined) {
    for (const er of Array.from(affected)) {
      affected.delete(er);
      backSubstituteRow(er, row, pCol, colToRows);
    }
  }
  pivots.set(pCol, row);
  for (const col of row.cols.keys()) if (col !== pCol) registerColRow(colToRows, col, row);
}

/** Solves exact Rational RREF over `target`'s connected component and extracts integer points. */
export function solveComponentLinearSystem(manual: LocationManual, target: string): ComponentLinearSolution {
  const componentInstructions = extractConnectedComponent(manual, target);
  const varIdx = new Map<string, number>();
  const varNames: string[] = [];
  const rows = encodeComponentRows(componentInstructions, varIdx, varNames);

  const pivots = new Map<number, SparseRow>();
  const colToRows = new Map<number, Set<SparseRow>>();
  for (const row of rows) insertPivotRow(row, pivots, colToRows);

  const piv = pivots.get(varIdx.get(target)!);
  if (piv === undefined || piv.cols.size !== 1) throw new Error(`Underdetermined location: ${target}`);
  if (piv.rx.den !== 1n || piv.ry.den !== 1n) throw new Error(`Non-integer coordinate for location: ${target}`);

  const integerPoints = new Map<string, Point2D>();
  for (const [col, row] of pivots) {
    if (row.cols.size === 1 && row.rx.den === 1n && row.ry.den === 1n) {
      integerPoints.set(varNames[col]!, createPoint(row.rx.num, row.ry.num));
    }
  }
  return Object.freeze({
    target, targetPoint: integerPoints.get(target)!, integerPoints,
    componentInstructions: Object.freeze(componentInstructions),
  });
}
