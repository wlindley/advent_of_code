import type { AirfieldGridPolicy, GridCoord, UnfoldedLightGrid } from '../../shared';

/** One calibration light anchored at a known world `(x, y)` coordinate. */
export interface GridAnchor {
  readonly id: string;
  readonly x: bigint;
  readonly y: bigint;
}

/** Three non-collinear anchors plus the target light ID to locate. */
export interface GridCalibration {
  readonly anchors: readonly [GridAnchor, GridAnchor, GridAnchor];
  readonly targetId: string;
}

/** Exact dihedral isometry `x = a*r + b*c + tx`, `y = d*r + e*c + ty` in BigInt. */
export interface GridIsometry {
  readonly a: bigint;
  readonly b: bigint;
  readonly d: bigint;
  readonly e: bigint;
  readonly tx: bigint;
  readonly ty: bigint;
}

type DihedralMatrix = readonly [bigint, bigint, bigint, bigint];
type AnchorTriple = readonly [GridAnchor, GridAnchor, GridAnchor];

const DIHEDRAL_MATRICES: readonly DihedralMatrix[] = Object.freeze([
  Object.freeze<DihedralMatrix>([1n, 0n, 0n, 1n]),
  Object.freeze<DihedralMatrix>([1n, 0n, 0n, -1n]),
  Object.freeze<DihedralMatrix>([-1n, 0n, 0n, 1n]),
  Object.freeze<DihedralMatrix>([-1n, 0n, 0n, -1n]),
  Object.freeze<DihedralMatrix>([0n, 1n, 1n, 0n]),
  Object.freeze<DihedralMatrix>([0n, 1n, -1n, 0n]),
  Object.freeze<DihedralMatrix>([0n, -1n, 1n, 0n]),
  Object.freeze<DihedralMatrix>([0n, -1n, -1n, 0n]),
]);

export const EXAMPLE_CALIBRATION: GridCalibration = Object.freeze({
  anchors: Object.freeze<AnchorTriple>([
    Object.freeze({ id: '1', x: 11n, y: 20n }),
    Object.freeze({ id: '2', x: 10n, y: 22n }),
    Object.freeze({ id: '3', x: 12n, y: 20n }),
  ]),
  targetId: '7',
});

export const PUZZLE_CALIBRATION: GridCalibration = Object.freeze({
  anchors: Object.freeze<AnchorTriple>([
    Object.freeze({ id: '1', x: 47n, y: 30n }),
    Object.freeze({ id: '2', x: 29n, y: 59n }),
    Object.freeze({ id: '3', x: 56n, y: 35n }),
  ]),
  targetId: '2026',
});

function requireGridCoord(grid: UnfoldedLightGrid, id: string, role: string): GridCoord {
  const coord = grid.positionOf(id);
  if (coord === undefined) {
    throw new Error(`Missing ${role} light ${id} in unfolded grid`);
  }
  return coord;
}

function matchesAnchor(isometry: GridIsometry, coord: GridCoord, anchor: GridAnchor): boolean {
  const r = BigInt(coord.row);
  const c = BigInt(coord.col);
  return (
    isometry.a * r + isometry.b * c + isometry.tx === anchor.x &&
    isometry.d * r + isometry.e * c + isometry.ty === anchor.y
  );
}

/** Solves the unique dihedral orientation + translation aligning all three anchors. */
export function findGridIsometry(
  grid: UnfoldedLightGrid,
  anchors: readonly [GridAnchor, GridAnchor, GridAnchor],
): GridIsometry {
  const coords = anchors.map((anchor) => requireGridCoord(grid, anchor.id, 'anchor'));
  const r0 = BigInt(coords[0]!.row);
  const c0 = BigInt(coords[0]!.col);
  const matches: GridIsometry[] = [];

  for (const [a, b, d, e] of DIHEDRAL_MATRICES) {
    const candidate = Object.freeze<GridIsometry>({
      a,
      b,
      d,
      e,
      tx: anchors[0].x - (a * r0 + b * c0),
      ty: anchors[0].y - (d * r0 + e * c0),
    });
    if (
      matchesAnchor(candidate, coords[1]!, anchors[1]) &&
      matchesAnchor(candidate, coords[2]!, anchors[2])
    ) {
      matches.push(candidate);
    }
  }

  if (matches.length === 0) {
    throw new Error('No dihedral grid orientation matches the calibration anchors');
  }
  if (matches.length > 1) {
    throw new Error('Calibration anchors are collinear and admit multiple orientations');
  }
  return matches[0]!;
}

/** Maps the calibration target light into world `x,y` coordinates. */
export function locateAnchoredLight(
  grid: UnfoldedLightGrid,
  calibration: GridCalibration,
): string {
  const isometry = findGridIsometry(grid, calibration.anchors);
  const target = requireGridCoord(grid, calibration.targetId, 'target');
  const r = BigInt(target.row);
  const c = BigInt(target.col);
  const x = isometry.a * r + isometry.b * c + isometry.tx;
  const y = isometry.d * r + isometry.e * c + isometry.ty;
  return `${x},${y}`;
}

/** Builds an AirfieldGridPolicy highlighting the calibration anchors and target light. */
export function createAnchoredOrientationPolicy(
  selectCalibration: (grid: UnfoldedLightGrid) => GridCalibration,
): AirfieldGridPolicy {
  return Object.freeze({
    metricLabel: 'Target Coordinates',
    evaluate: (grid: UnfoldedLightGrid): string =>
      locateAnchoredLight(grid, selectCalibration(grid)),
    highlightCoords: (grid: UnfoldedLightGrid): readonly GridCoord[] => {
      const calibration = selectCalibration(grid);
      const ids = [...calibration.anchors.map((a) => a.id), calibration.targetId];
      return Object.freeze(ids.map((id) => requireGridCoord(grid, id, 'highlight')));
    },
  });
}

function selectPart2Calibration(grid: UnfoldedLightGrid): GridCalibration {
  return grid.positionOf(PUZZLE_CALIBRATION.targetId) !== undefined
    ? PUZZLE_CALIBRATION
    : EXAMPLE_CALIBRATION;
}

export const PART2_ORIENTATION_POLICY: AirfieldGridPolicy =
  createAnchoredOrientationPolicy(selectPart2Calibration);
