# `shared/core`

## Consumer Guide
Pure, runtime-agnostic contracts and reusable domain utilities shared across Advent of Code puzzle solvers, `tools/aoc/`, and `site/`.

### Public API (`shared/core/index.ts`)
- `PuzzleSolver<TInput, TAnswer, TTrace>`: standard interface implemented by every puzzle part's domain module (`parse`, `solve`, optional `trace`).
- `PuzzleMeta`, `PuzzlePart`, `RuntimeMode`, `SolveExecution`, `TraceOptions`: solver metadata, execution result, and bounded trace contracts.
- `executeSolver(solver, rawInput, clock?)`: executes `parse` + `solve` and returns `{ answer, elapsedMs, runtime }`.
- `formatDayFolder(day)` / `formatPartKey(year, day, part)`: canonical path/ID formatters with boundary validation.
- `euclideanMod(dividend, divisor)`: non-negative Euclidean modulo in `[0, divisor)` with safe-integer validation.
- `bigintLog2(value)` / `bigintIsqrt(n)` / `formatCompactBigInt(value)`: exact top-53-bit `log2` (no overflow past `2^1024`), exact floor integer square root, and compact K/M/B/T/Q or scientific notation formatting for arbitrary-precision `bigint`s.
- `Rational`, `gcdBigInt`, `lcmBigInt`, `floorDiv`, `ceilDiv`: exact arbitrary-precision rational arithmetic and BigInt number-theory helpers.
- `RationalLinearSystem`: incremental exact Gauss-Jordan RREF linear system solver over `Rational` numbers with dynamic `rank` / `isFullRank` getters.
- `extGcdBigInt(a, b)`, `modPositiveBigInt(value, modulus)`, `modInverseBigInt(value, modulus)`, `solveCongruences(congruences)`, `Congruence`, `ExtGcdResult`: extended Euclidean algorithm, positive modular reduction, modular multiplicative inverse, and generalized Chinese Remainder Theorem solver supporting coprime and non-coprime moduli.
- `bitmapFont.ts`: canonical 30-bit 5×6 AoC bitmap font (`GLYPH_WIDTH`, `GLYPH_HEIGHT`, `GLYPH_BIT_COUNT`, `MAX_GLYPH_MASK`, `GlyphTemplate`, `CANONICAL_GLYPHS`, `CANONICAL_GLYPH_LOOKUP`, `packGlyphMask`, `formatGlyphMask`, `buildGlyphLookup`, `decodeGlyphMask`, `decodeCanonicalGlyph`, `extractGlyphMask`, `tryDecodeBitmapGrid`).
- `Gf2LinearSystem`, `Gf2Equation`, `bitCount`, `DEFAULT_MAX_NULLITY`: GF(2) linear system solver over BigInt bitmasks.
- `MinHeap<T>`: generic binary min-heap priority queue (`peek`, `push`, `pop`, dynamic `size` / `isEmpty`) for Dijkstra, A*, and priority-queue search.
- `DirectedGraph`: immutable directed graph with topological sort, cycle detection, and path counting.
- `Grid2D<T>`, `DIRS_4`, `DIRS_8`, `GridDelta`: immutable rectangular row-major grid parser/container and frozen orthogonal/8-way direction vectors.
- `ClosedInterval`, `IntervalUnion`: immutable `bigint` inclusive `[start, end]` interval (with `contains`, `containsInterval`, `overlaps`, `intersection`, `subtract`) and sorted disjoint non-adjacent interval union with $O(\log K)$ binary-search lookup.
- `DisjointSet`: compact `Int32Array`-backed union-find with union-by-size and iterative path compression.
- `md5Hex`, `md5Bytes`, `md5AsciiSingleBlock`, `md5WordsToHex`, `md5WordsToAsciiHex`: browser- and Node-compatible pure-TypeScript RFC 1321 MD5 with zero-allocation single-block fast path for high-throughput hash searches.
- `validateMaxSteps`, `sampleTraceIndices`: bounded endpoint-preserving trace frame sampling helpers.
- `createFinaleSolver`, `buildStarCanopy`, `verifyFinaleStar`, `traceFinale`, `parsePriorStars`, `FINALE_SUBMISSION_VALUE`, `FinaleStarNode`, `FinaleTraceFrame`: reusable Advent of Code final-day finale solver and star-canopy illumination trace builder.
- `Clock` & `systemClock`: injectable monotonic timing boundary for deterministic tests.

## Maintainer Guide
- **Strict DAG rule**: `shared/core` sits at the bottom of the dependency graph. Never import from `shared/viz`, `site/`, `tools/`, or any `<year>/` folder, and never reference DOM/React APIs so solvers run identically in Node CLI and browsers/Web Workers.
- **On-demand promotion**: Only promote general-purpose algorithms (grids, graph search, number theory, Worker pools) here when real puzzles need them, with ~100% branch coverage tests.
