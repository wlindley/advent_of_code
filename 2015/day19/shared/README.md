# 2015 Day 19 Shared Module — Medicine for Rudolph

## Consumer Documentation

Pure TypeScript domain and visualization building blocks for Advent of Code 2015 Day 19 (`part1` and `part2`).

### Public Exports (`2015/day19/shared/index.ts`)
- **Parsing**: `parsePlantSpec(raw)`, `tokenizeMolecule(molecule)`
- **Part 1 Calibration**: `countDistinctCalibrationMolecules(spec)`, `traceCalibration(spec, maxSteps)`, `CALIBRATION_STRATEGY`
- **Part 2 Synthesis (Sparse Weighted CYK)**: `compileGrammar(spec, startSymbol)`, `solveMinimumSynthesis(spec, startSymbol)`, `synthesizeMolecule(spec, startSymbol)`, `traceSynthesis(spec, startSymbol, maxSteps)`, `SYNTHESIS_STRATEGY`
- **Solver**: `MedicineSolver<TStep>` implementing `Required<PuzzleSolver<PlantSpec, string, TStep>>`
- **Types & Constants**: `DEFAULT_MAX_TRACE_STEPS`, `DEFAULT_START_SYMBOL`, `PlantSpec`, `ReplacementRule`, `CalibrationStep`, `SynthesisStep`, `SynthesisResult`, `MedicineStrategy`

### UI Components (`2015/day19/shared/viz/`)
- `MoleculeRibbon`: windowed chemical-token strip highlighting active replacement spans.
- `CalibrationVisualizer`: interactive single-step calibration playback with distinct-count chart.
- `SynthesisVisualizer`: interactive minimum-step derivation playback with token-growth chart.

---

## Maintainer Documentation

### Module DAG
- `types.ts` -> `parser.ts` -> `calibration.ts` / `grammar.ts` -> `reconstruct.ts` -> `cyk.ts` -> `solver.ts` -> `index.ts`
- `viz/*.tsx` imports from `../index` and `../../../../shared/viz`; `shared/index.ts` never imports from `viz/`.

### Key Invariants
- **Calibration (`calibration.ts`)**: scans `indexOf(rule.from, pos)` advancing by `found + 1` so overlapping matches (e.g. `AA` in `AAA`) and arbitrary characters (`H2O`) are handled accurately. `traceCalibration` tracks the full `Set<string>` across all applications while uniformly sampling up to `maxSteps` frames, emitting 1 summary frame when zero rules match.
- **Grammar & Sparse Weighted CYK (`grammar.ts`, `cyk.ts`, `reconstruct.ts`)**:
  - Right-binarizes rules of length `>= 3` using shared suffix non-terminals (`cost: 0, origRuleIndex: -1`) while top productions carry `cost: 1`.
  - Uses triangular span indexing (`rowBase[len] + i`) and sparse active-symbol/endpoint lists (`cellLeftSyms`, `leftEndsFrom`, `cellHasAny`) with strict-improvement Bellman-Ford unit-rule closure (`+1` cost guarantees cycle termination).
  - `reconstructDerivation` unwinds the right spine on an explicit LIFO stack (stack-safe, zero deep recursion) to emit exact left-to-right `SynthesisStep`s.
