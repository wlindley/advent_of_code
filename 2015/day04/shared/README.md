# `2015/day04/shared` — AdventCoin MD5 Mining Domain & Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode interactive visualizer for Advent of Code 2015 Day 4 ("The Ideal Stocking Stuffer").

- `index.ts`: pure TypeScript barrel exporting `AdventCoinSolver`, `parseSecretKey`, `countLeadingZeroNibbles`, `ZERO_PREFIX_MASKS`, `DEFAULT_MAX_NONCE`, `DEFAULT_MAX_TRACE_STEPS`, and frozen `AdventCoinInput` / `MiningFrame` types. Zero React/DOM imports.
- `viz/AdventCoinVisualizer.tsx` & `viz/MinerDigestView.tsx`: shared MD5 prefix-mining visualizer parameterized by `AdventCoinSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 120` milestone frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen input/frame value types and default step/nonce bounds.
- `parser.ts`: `parseSecretKey` trims outer whitespace and validates single-line printable non-whitespace ASCII (`1..40` bytes) so `key + decimalNonce` fits inside one 55-byte MD5 block.
- `miner.ts`: `AdventCoinSolver(targetZeros, maxNonce)` reuses `md5AsciiSingleBlock` with an in-place ASCII decimal odometer, checking `out[0] & ZERO_PREFIX_MASKS[targetZeros]` with zero per-nonce heap allocations, and recording milestone/near-miss frames via `sampleTraceIndices` in `trace()`.
