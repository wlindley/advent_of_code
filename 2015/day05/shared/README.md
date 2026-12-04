# `2015/day05/shared` — Nice Strings Classifier & Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode interactive visualizer for Advent of Code 2015 Day 5 ("Doesn't He Have Intern-Elves For This?").

- `index.ts`: pure TypeScript barrel exporting `NiceStringsSolver`, `V1_NICE_POLICY`, `V2_NICE_POLICY`, `parseCandidateStrings`, `DEFAULT_MAX_TRACE_STEPS`, and frozen value types (`NiceStringInput`, `NiceStringPolicy`, `RuleCheck`, `StringEvaluation`, `NiceStringFrame`). Zero React/DOM imports.
- `viz/NiceStringsVisualizer.tsx` & `viz/StringInspectionView.tsx`: shared character-tile inspector and rule-checklist visualizer parameterized by `NiceStringsSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 240` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen input, rule check, string evaluation, policy interface, and trace frame types.
- `parser.ts`: `parseCandidateStrings` trims lines, skips blank lines, and rejects empty input or any non-`/^[a-z]+$/` line.
- `classifier.ts`: implements `V1_NICE_POLICY` (3+ vowels, double letter, no `ab`/`cd`/`pq`/`xy`) and `V2_NICE_POLICY` (non-overlapping repeated pair, `xyx` gapped repeat), plus `NiceStringsSolver` with `sampleTraceIndices`-bounded cumulative frames.
