# Advent of Code — Learnings & Playbook

High-signal engineering, algorithmic, testing, and visualization rules distilled from **2026 (live, 8/8 released), 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, and 2015 (536/536 consecutive first-try stars, 0 wrong submissions, 100% V8 coverage)**. Consult during puzzle analysis and design review before coding each part.

---

## 1. Shared Primitives Inventory (`shared/core/` & `shared/viz/`)

Check here before writing day-local helpers. Work sequentially 1 year at a time directly on `main`, and extract any newly duplicated/generalizable primitive into `shared/core/` or `shared/viz/` immediately after solving each puzzle day.

### `shared/core/` (Pure TS, Node + Browser + Worker safe)
- **`solver.ts` & `finale.ts`**: `PuzzleSolver`, `executeSolver`, `formatDayFolder`, `formatPartKey`, `Clock`, `systemClock`; `createFinaleSolver`, `buildStarCanopy`, `traceFinale`, `parsePriorStars`, `verifyFinaleStar`.
- **`math.ts` & `crt.ts`**: `euclideanMod` (safe-int, `-0`-free), `bigintLog2` (top-53-bit exact log2 past `2^1024`), `bigintIsqrt` (exact floor `√n`), `formatCompactBigInt` (K/M/B/T/Q + scientific notation past `10^18`), `popcount32` (branch-free 32-bit SWAR popcount), `extGcdBigInt`, `modPositiveBigInt`, `modInverseBigInt`, `modPowBigInt`, `solveCongruences` (generalized `BigInt` CRT).
- **`bitmapFont.ts`**: canonical 30-bit 5×6 AoC uppercase bitmap font (`GLYPH_WIDTH`, `GLYPH_HEIGHT`, `GLYPH_BIT_COUNT`, `MAX_GLYPH_MASK`, `GlyphTemplate`, `CANONICAL_GLYPHS`, `CANONICAL_GLYPH_LOOKUP`, `packGlyphMask`, `formatGlyphMask`, `buildGlyphLookup`, `decodeGlyphMask`, `decodeCanonicalGlyph`, `extractGlyphMask`, `tryDecodeBitmapGrid` with `minX` / `minX - 1` origin fallback).
- **`rational.ts`**: immutable `BigInt` `Rational`, `gcdBigInt`, `lcmBigInt`, `floorDiv`, `ceilDiv`.
- **`linear.ts`**: `RationalLinearSystem` (incremental exact Gauss-Jordan RREF solver over arbitrary-precision `Rational`s).
- **`interval.ts`**: immutable `BigInt` `ClosedInterval` and `IntervalUnion` (`contains`, `findContaining`, `totalLength`). *Trap*: `IntervalUnion` coalesces integer-adjacent ranges (`[2,3] ∪ [4,5]`), so use `ClosedInterval` directly for pairwise overlap/containment checks.
- **`grid.ts` & `summedAreaTable.ts`**: immutable `Grid2D<T>`, `DIRS_4`, `DIRS_8`, `GridDelta` (preserves significant spaces by stripping only trailing line endings); `SummedAreaTable2D` (`fromGrid`, `rectSum`, `rectSumUnchecked` for `O(1)` 2D axis-aligned rectangle queries).
- **`collections.ts` & `heap.ts`**: `countFrequencies<T>` (prototype-safe `Map<T, number>` tally), `MinHeap<T>` (binary min-heap with custom comparator for Dijkstra, A*, and priority-queue searches), and `selectTopK<T>` (bounded `O(M log k)` best-first top-K selector).
- **`disjointSet.ts`**: `Int32Array`-backed `DisjointSet` (iterative path compression, union-by-size, `componentCount`, `componentSizes`).
- **`dag.ts`**: immutable `DirectedGraph<T>` (`relevantSubgraph`, iterative Kahn `topologicalOrder`, `BigInt` `countPaths` with R-scoped cycle detection).
- **`gf2.ts`**: arbitrary-width `BigInt` `Gf2LinearSystem` (Gauss-Jordan RREF, nullspace basis, Gray-code `minWeightSolution`) and `bitCount`.
- **`trace.ts`**: `validateMaxSteps`, `sampleTraceIndices` (endpoint-preserving uniform sampling).
- **`md5.ts`**: pure-TS RFC 1321 MD5 (`md5Hex`, `md5Bytes`, `md5AsciiSingleBlock`, `md5WordsToHex`, `md5WordsToAsciiHex`, ~6.1M single-block hashes/sec, browser + Node + Worker safe without `node:crypto`).
- **`tsp.ts`**: generic `O(N^2 · 2^N)` Held-Karp bitmask DP (`solveHeldKarp`, `MAX_HELD_KARP_NODES`) supporting `min`/`max` goals, open paths vs closed cycles, signed edge weights, and optional `fixedStart` — shared across 2016 Day 24, 2015 Day 9, and 2015 Day 13.

### Year-Scoped Shared Modules (`2019/shared/intcode/`, `2018/shared/wristDevice/`, `2017/shared/knotHash/`, `2016/shared/assembunny/`)
- **`2019/shared/intcode/`**: `IntcodeMachine`, `IntcodeProgram`, `SparseIntcodeMemory`, `IoChannel`, `BufferedIoChannel`, and `CursorIoChannel` (`O(1)` input + output drain cursors, `pendingOutputCount`, `takeOutput`, `drainOutputs`, `pushAscii`, `drainAscii`, `drainAsciiWithValue`).
- **`2018/shared/wristDevice/`**: 16-opcode register machine (`opcodes.ts`: `OPCODE_NAMES`, `executeOpcode`) and `#ip`-bound symbolic program parser/stepper (`program.ts`: `parseWristProgram`, `stepWristProgram`), shared across 2018 Days 16, 19, and 21.
- **`2017/shared/knotHash/`**: 256-mark circular span-reversal engine (`applyKnotStep`, `runKnotRounds`), ASCII length encoder (`asciiToKnotLengths`), 16×16 XOR dense hash (`computeDenseHash`, `knotHashBytes`, `knotHashHex`), shared across 2017 Days 10 and 14.
- **`2016/shared/assembunny/`**: 6-opcode VM (`cpy`, `inc`, `dec`, `jnz`, `tgl`, `out`) with sound `add-loop`/`mul-acc` peephole folding and `(value, registers, ip)` `onOutput` hook, shared across 2016 Days 12, 23, and 25.

### `shared/viz/` (React UI primitives)
- **`InputRunner`**, **`PlaybackControls`**, **`usePlayback`**, **`PuzzlePartManifest`**, **`VisualizerProps`**, **`FinaleCanopyVisualizer.tsx`** (pairs with `createFinaleSolver` so all Day 25 Part 2 finales are ~6-line domain + ~8-line viz wrappers), and **`canvasTokens.tsx`** (`resolveCanvasTheme`, `parseCssRgb`, `mixRgb`, `prepareHiDpiCanvas` for light-mode HiDPI Canvas 2D visualizers).

---

## 2. Zero-Churn Part 2 Architecture (`<YYYY>/dayNN/shared/`)

- **Preserve raw fidelity when parsing Part 1**: Keep unreduced magnitudes, raw tokens/columns, alphanumeric labels, and significant leading/trailing whitespace (never `.trim()` ASCII drawings or column worksheets; strip only trailing newlines / outer blank lines).
- **Design for the Part 2 axis of change**: Parameterize counts (`k`, window width, step/blink/unfold factor, `BigInt` offsets) and pluggable behaviors via narrow polymorphic interfaces (rule, strategy, operator, topology, decoder, metric) or factory helpers in `dayNN/shared/`. Prefer polymorphic dispatch or total `Record<Kind, ...>` maps over type-tag `switch` chains.
- **Zero cross-part coupling**: Enforce the strict one-way DAG (`shared/core` → `dayNN/shared` → `partP/domain` → `partP/viz` → `site/`). Never import `part1/` from `part2/`.
- **Single source of truth**: Keep domain entities immutable (`Object.freeze`) and compute derived values (totals, counts, bounds, masks, ratios) via getters so state never drifts.
- **Structural validation at the right boundary**: Keep `dayNN/shared/` entity validation structural (not Part-1-rule-specific) so Part 2 can reuse the same models. Always validate all referenced node/workflow targets *before* building a `DirectedGraph` so undefined targets aren't auto-synthesized as sinks.

---

## 3. Exact Math, Bitwise & Geometry Traps

- **Default to `BigInt` / `Rational` whenever values can grow super-linearly**: Guard against both `Number.MAX_SAFE_INTEGER` (`2^53 - 1`) and `BigInt64Array` (`2^63 - 1`). Convert operands to `BigInt` *before* multiplying (`BigInt(a) * BigInt(b)`).
- **Signed division & modulo**: JS `/` truncates toward zero and `%` retains negative signs. Always use `floorDiv`/`ceilDiv` for signed `BigInt` division (e.g., negative balanced-base encoding, odd-parity lattice pinches `(s + d - 1n) / 2n`) and `euclideanMod` with pre-reduced step `(steps % M)`. Negate integer coordinates with `0 - x` to prevent `-0` without branches.
- **Exact linear algebra & geometry**:
  - Normalize 2D cross-product determinants to `d > 0n` so ray/box sign checks stay branch-clean in exact `BigInt`.
  - Use shifted integer discriminants (`Δ' = T^2 - 4(D + 1)`) with `bigintIsqrt` to exclude boundary ties without float rounding.
  - Solve 2×2 / linear systems via exact `BigInt` Cramer + `extGcdBigInt` collinear fallback or `RationalLinearSystem`; handle shared-velocity (`dv === 0n`) axes explicitly.
  - Clip viewport rays in world coordinates via exact `Rational` Liang-Barsky before normalizing the two clipped endpoints—prevents `BigInt` velocity underflow (`(v * scale) / span === 0n`).
- **Bitwise & sorting traps**:
  - Never use 32-bit JS bitwise ops for widths `>= 31` (52-letter alphabets, wide grids, >31 items): use `BigInt` masks + `bitCount` / `bigintLog2`, or validate masks strictly in `[0, 0x7fffffff]`.
  - Never call `Array.prototype.sort()` without a numeric comparator (or sort private `Float64Array`/`Int32Array` copies).
  - Never call `Math.log2(Number(big))` (overflows past `2^1024`): use `bigintLog2` with `-1` (never `0 = log2(1n)`) as the unvisited sentinel. Scale huge `BigInt` coordinates in `BigInt` (`(val - lo) * scale / span`) before `Number()` conversion.

---

## 4. Strict V8 100% Coverage & Encapsulation Hygiene

- **Zero default parameters in covered `.ts` files**: V8 treats every `param = default` as an extra branch. Pass explicit arguments or normalize via `validateMaxSteps(opt, DEFAULT)` and test both omitted and explicit calls.
- **Zero unreachable defensive branches**:
  - Make invalid states unrepresentable via constructor invariants, exact parameter arity, and discriminated unions.
  - Replace `switch` + unreachable `default` with total `Record<Union, ...>` tables; never duplicate the same validation in both parser and constructor.
  - Use mathematically tight loop bounds (e.g., `i > 0` when index `0` is guaranteed valid) and branch-free guards like `Math.max(1, maxVal)` instead of `if (maxVal === 0)`.
  - **Queue-exhausting small-subgraph BFS**: When target reachability is structurally guaranteed (e.g., extracting saturated unit-flow paths), let `while (qHead < qTail)` drain the small subgraph instead of early-returning on `v === target`, avoiding an uncovered V8 loop-exit false branch.
- **Never call `Object.freeze()` on `TypedArray`s**: V8 throws `TypeError` on non-empty TypedArrays. Encapsulate `Int32Array`/`Uint8Array`/`Uint32Array`/`Float64Array` in private fields, freeze only the owning wrapper/plain arrays, and translate internal `-1` sentinels to `null` at public boundaries.
- **Prototype-safe collections**: Use `Map`/`Set` (not plain objects) for arbitrary string keys (labels, nodes, wires) to avoid `Object.prototype` collisions and preserve insertion order.
- **Coverage edge tests**: Include borderless grids (to hit all 4 OOB neighbor checks), empty/single-element inputs, exact-threshold equality (`>=` vs `>`), and trace-cap boundaries (`maxSteps <= reservedFrames` so `sampleTraceIndices` never receives `<= 0`).

---

## 5. High-ROI Algorithmic Patterns & Performance

- **Flat TypedArrays + generation stamping**:
  - 1-cell zero-padded 2D/3D `Uint8Array`/`Int32Array` grids eliminate inner bounds checks and guarantee a connected outer shell at `(0,0,0)` for exterior flood BFS.
  - Reuse method-local generation-stamped `Uint32Array`/`Int32Array` arrays across trials to eliminate GC and zero-fill overhead while remaining re-entrant. Use `TextDecoder('ascii')` on flat ASCII byte grids for fast board fingerprints.
- **Graph, Search & DP reductions**:
  - **Reverse BFS from target** unifies single-start and multi-source shortest paths in one pass.
  - **Corridor contraction** (collapsing degree-2 chains, pruning `from === end` / `to === start`) + descending-weight CSR branch-and-bound with admissible upper bounds solves hard longest-simple-path mazes in milliseconds.
  - **Macro-leg graphs** `(r, c, axis)` + intrusive circular Dial buckets outperform 4D heap Dijkstra on constrained-turn grids.
  - **All-optimal-paths extraction**: Stop forward Dijkstra at `poppedCost > bestScore` (not first goal pop), then run `O(V_opt)` tight-edge backward BFS (`dist[u] + w === dist[v]`).
  - **Forward-star undirected flow graphs**: Store undirected edges in flat `Int32Array` `head`/`to`/`next` arrays as paired half-edges `(2e, 2e + 1)` for `O(1)` reverse lookup via `he ^ 1` (`cap[he] -= 1; cap[he ^ 1] += 1; cur = to[he ^ 1]`); pair with reverse-BFS target probes and capped unit-capacity Edmonds-Karp (`flow < k + 1`) for millisecond min-cuts and edge-disjoint path extraction.
  - **Offline connectivity**: Record earliest-block timestamps in an `Int32Array` and run reverse-time `DisjointSet` percolation (`firstFall[idx] === k`) for near-linear cut finding.
  - **Bitmask & separable sweeps**: Block-strided SOS Max-DP cuts disjoint 2-agent subset pairing from `O(3^K)` to `O(K · 2^K)`. Separable 1D edge-cut sweeps (`prefix * (G - prefix) * width`) replace `O(G^2)` pairwise Manhattan sums.
  - **Canonical-pair BFS & Bipartite Zero-Stale-Pop A\***: Unpruned canonical-pair BFS avoids unsound "never move down to empty floors" heuristics while staying exact and fast; breaking consistent-heuristic A\* ties by `(f, g)` on bipartite state graphs guarantees zero stale heap pops (and zero unreachable V8 coverage branches).
  - **Exact Grammars, Witness Partitioning & Settled-Set Dijkstra**: Right-binarized sparse weighted CYK DP with suffix interning and cycle-safe Bellman-Ford unit closure solves arbitrary CFGs exactly with verified derivation replay (2015 Day 19); updating branch-and-bound bounds only after constructing a verified `(k - 1)`-way complement witness prevents unsound pruning on adversarial infeasible subsets (2015 Day 24); settled-set `MinHeap` Dijkstra with terminal victory nodes guarantees global minimum cost across multi-phase turn transitions with zero stale-pop V8 coverage traps (2015 Day 22); zero-clear generation-stamped `Int32Array` residue probing verifies barcode periodicity across 20k-char inputs in ~3.6 ms (2026 Day 4).
- **Cycle fast-forwarding & periodicity**:
  - Key rho-cycle states strictly by a sound bisimulation invariant (full board fingerprint, top-down reachable cavity, or exact `(ip, regs, expectedBit)` for deterministic output streams)—never scalar metrics or arbitrary prefix heuristics.
  - Use `solveCongruences` (multi-hit `BigInt` CRT) with max-prefix anchor checks for simultaneous periodic hits; verify `second - first === first` before folding zero-phase `lcmBigInt`; validate polynomial extrapolations against an extra `k = 3` sample to catch delayed stabilization.
- **Geometry & parsing idioms**:
  - Use Shoelace + Pick's theorem or north-port scanline parity instead of rasterizing huge loops; point+gap coordinate compression + 2D prefix sums for large orthogonal polygons; 4-quadrant convex/concave corner counting for polygon sides (immune to diagonal pinches).
  - Never key tree nodes by basename (inputs reuse identical names across subtrees); always key by canonical path or node ID. On signed difference pyramids, test `row.every(v => v === 0n)` (never `sum === 0n`).

---

## 6. Differential Oracles & Verification Discipline

- **Always cross-check fast/subtle solvers against an independent oracle in tests** before submitting:
  - *Math / Linear / CRT*: closed-form `O(1)` / `BigInt` Cramer vs brute-force grid scan, `Rational` RREF, or per-divisor CRT residue vector; algebraic inversion vs raw-input substitution.
  - *Intervals & Geometry*: two-pointer interval split vs per-item brute-force + backward endpoint pullback; scanline parity vs Shoelace+Pick's + 2×-expanded BFS; coordinate-free 3D cube net folding vs 3D `[0..S-1]^3` voxel-sticker walker.
  - *Graphs & DP*: SOS Max-DP vs `O(3^K)` submask / raw minute-by-minute DP; tight-edge backward BFS vs per-directed-state bidirectional Dijkstra; contracted CSR DFS vs uncontracted raw-grid DFS; min-cut / Stoer-Wagner vs Edmonds-Karp max-flow / randomized contraction; flat-grid diffusion / blizzard BFS vs `Set<string>` simulator; cycle fast-forwarding vs un-accelerated multi-period linearity (`f(μ + kλ + r) === f(μ + r) + kΔ`).
- **Adversarial & fuzz fixtures**: Pair official examples with 20–100 seeded PRNG cases plus explicit boundary fixtures: `> 2^53` and odd-low-bit `> 2^63` BigInts, negative coordinates, duplicates, unreachable/cyclic inputs, and all symmetry/pinch quadrants.
- **CI Vitest V8 RPC & timing budget**: Never let a single synchronous brute-force test (e.g., 64 stretched MD5 keys) block a Vitest worker for `> 15–20 s` under V8 coverage on 2-core CI runners, or Vitest's internal 60s `onTaskUpdate` RPC ping will time out; test full coverage via smaller parameterized limits (`k = 1` key / small `N`) while keeping full-scale CLI verification separate. Likewise, avoid tight wall-clock timing assertions (`< 200 ms`) in unit tests—use generous CI-safe upper bounds (`< 2000 ms`) so V8 instrumentation jitter never flakes deploys.

---

## 7. Visualization, Layout & Runtime Contracts

- **`.tsx`-only under `viz/`**: Vitest's coverage glob (`[0-9]{4}/**/shared/**/*.ts`) covers every `.ts` file under `shared/`. Put pure-TS layout/projection helpers directly in `dayNN/shared/` (with 100% tests) and keep all UI/Canvas/SVG files under `shared/viz/` and `partP/viz/` strictly `.tsx`.
- **Zero `viz/` imports in `shared/index.ts`**: Keep `dayNN/shared/index.ts` and `partP/domain/` 100% DOM/React-free so Node CLI and Web Workers import them cleanly.
- **Layout & light-mode contrast**: Wrap multi-card visualizers in `<div className="stack">`; wrap both `parse` and `trace` in `try/catch` so invalid or undersized custom inputs render friendly errors. Style exclusively for the site's light theme using CSS variables (`--surface`, `--bg`, `--border`, `--text`, `--muted`, `--accent`, `--gold`, `--ok`, `--warn`, `--err`) with WCAG-legible contrast.
- **Bounded traces & rendering performance**: Always bound trace frames via `validateMaxSteps` + `sampleTraceIndices` (use a 2-pass probe-then-capture when history is huge, preserving key milestones/landmarks). Batch large grids into elevation-band SVG `<path>`s or render on HiDPI `<canvas>`—never mount thousands of individual SVG elements.
- **Runtime escalation & workflow**:
  - Escalation ladder: main thread → Web Worker (`> ~500 ms` or embarrassingly parallel) → local Rust CLI (only if optimized TS/Workers would exceed 5 min or browser RAM).
  - Solve 1 back-catalog year at a time directly on `main` (preempting immediately for daily `2026` releases), with a per-puzzle refactor/extract to `shared/` step after each solved day.
  - Final-day Part 2 uses `createFinaleSolver` (`level=2`, `answer=0`) + `FinaleCanopyVisualizer` after all 49 prior stars are verified.
