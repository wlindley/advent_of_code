# `2015/day08/shared` — Matchsticks String Literal Engine & Token Visualizer

## Consumer Guide
Pure TypeScript string-literal tokenizer, overhead policy engine, and shared React token-ribbon visualizer for Advent of Code 2015 Day 8 ("Matchsticks").

- `index.ts`: pure TypeScript barrel exporting `StringLiteral`, `parseStringLiterals`, `DECODE_OVERHEAD_POLICY`, `ENCODE_OVERHEAD_POLICY`, `MatchsticksSolver`, and token/trace types. Zero React/DOM imports.
- `viz/MatchsticksVisualizer.tsx` & `viz/TokenRibbonView.tsx`: interactive token-pill breakdown and cumulative line-overhead table bounded to `DEFAULT_MAX_TRACE_STEPS = 200` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: token, inspectable literal, policy, and trace-step interfaces plus `DEFAULT_MAX_TRACE_STEPS`.
- `literal.ts`: `StringLiteral` (frozen value object storing only `raw` and `tokens`, computing `codeLength`, `memoryLength`, `encoded`, `encodedLength`, `decodeDelta`, `encodeDelta`, and `escapeCount` dynamically via getters) and `parseStringLiterals`.
- `policies.ts`: `DECODE_OVERHEAD_POLICY` (Part 1), `ENCODE_OVERHEAD_POLICY` (Part 2), and `MatchsticksSolver` reusing `validateMaxSteps` and `sampleTraceIndices` while preserving exact cumulative totals across sampled frames.
