# `2017/day04/shared` — High-Entropy Passphrases Domain & Audit Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode passphrase audit visualizer for Advent of Code 2017 Day 4 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parsePassphrases`, `evaluatePassphrase`, `auditPassphrases`, `tracePassphrases`, `EXACT_WORD_POLICY`, `ANAGRAM_CANONICAL_POLICY`, `PassphraseSolver`, and frozen trace/check types. Contains zero React/DOM imports.
- `viz/PassphraseVisualizer.tsx` & `viz/PassphraseAuditView.tsx`: shared interactive audit visualizer parameterized by `PassphraseSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen value types (`PassphraseCheck`, `PassphraseAuditResult`, `PassphraseTraceFrame`, `PassphraseMode`) and `DEFAULT_MAX_TRACE_STEPS`.
- `parser.ts`: `parsePassphrases` strips `\r`, skips blank lines, validates lowercase `[a-z]+` tokens, and freezes output arrays.
- `passphrase.ts`: `PassphraseWordPolicy` strategy objects (`EXACT_WORD_POLICY`, `ANAGRAM_CANONICAL_POLICY`), collision grouping by canonical key, bounded trace sampling via `sampleTraceIndices`/`validateMaxSteps`, and `PassphraseSolver`.
