# 2015 Day 16 — Shared MFCSAM Audit Model & Visualizer

## Consumer Documentation

Provides the Aunt Sue parser, MFCSAM compound reading constants, Part 1 / Part 2 comparison policies, shared `AuntSueSolver`, and interactive MFCSAM audit visualizer for AoC 2015 Day 16 ("Aunt Sue").

### Public Exports (`shared/index.ts`)
- `COMPOUND_NAMES` / `MFCSAM_READING`: canonical 10-compound list and MFCSAM target counts.
- `parseAuntSue(line)` / `parseAuntSues(input)`: parses Sue profiles into immutable objects, rejecting malformed lines, unknown compounds, duplicate compounds on a line, empty inputs, and duplicate Sue IDs.
- `EXACT_MFCSAM_POLICY` / `RETROENCABULATOR_MFCSAM_POLICY`: Part 1 (`=`) and Part 2 (`cats`, `trees` `>`; `pomeranians`, `goldfish` `<`; others `=`) policies.
- `auditSue(profile, policy, target)`: evaluates all remembered facts for a profile.
- `AuntSueSolver`: `PuzzleSolver<string, string, SueAuditStep>` parameterized by `MfcsamPolicy` and target reading.

### UI Components (`shared/viz/`)
- `MfcsamVisualizer`: playback-driven audit UI with `PlaybackControls`, summary metrics, `MfcsamTapeView`, and an audited-Sues history table.
- `MfcsamTapeView`: 10-compound MFCSAM ticker tape highlighting remembered facts (`PASS`, `FAIL`, or `?`).

## Maintainer Documentation

- **Pure Domain / UI Split**: `shared/index.ts` is pure TypeScript with zero React or DOM imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
- **Bounded Trace**: `AuntSueSolver.trace` validates uniqueness across all profiles, records steps up through the matching Sue (`matchIndex + 1`), and samples via `sampleTraceIndices` so the final frame always shows the winning Aunt Sue.
