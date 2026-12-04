# `2015/day12/shared` — JSON Accounting Ledger Engine & Visualizer

## Consumer Guide
Pure TypeScript JSON accounting evaluator, policy-parameterized solver, and shared React Canvas 2D visualizer for Advent of Code 2015 Day 12 ("JSAbacusFramework.io").

- `index.ts`: pure TypeScript barrel exporting `parseJsonDocument`, `evaluateJsonLedger`, `traceJsonLedger`, `INCLUDE_ALL_OBJECTS_POLICY`, `IGNORE_RED_OBJECTS_POLICY`, `AccountingLedgerSolver`, `DEFAULT_MAX_TRACE_STEPS`, and immutable AST/trace types. Zero React/DOM imports.
- `viz/AbacusVisualizer.tsx` & `viz/LedgerCanvas.tsx`: interactive accounting ledger visualizer plotting the running sum curve, zero baseline, pruned-object markers, summary metrics, and recent ledger events table bounded to 400 sampled frames.

## Maintainer Guide
- `types.ts`: `JsonValue`, `JsonObject`, `ObjectFilterPolicy`, `LedgerTraceStep`, `AccountingSummary`, and `DEFAULT_MAX_TRACE_STEPS` (`240`).
- `ledger.ts`: parses raw JSON via `JSON.parse` (rejecting empty/malformed documents with `SyntaxError`), traverses parsed values iteratively with an explicit stack (pushing children in reverse order for left-to-right document traversal without call-stack overflow), and downsamples trace events via `sampleTraceIndices` from `shared/core`. Empty documents emit a single synthetic summary step at `$` so playback always has at least one frame.
- `solver.ts`: `AccountingLedgerSolver(policy)` freezes itself and implements `parse`, `solve`, and bounded `trace`.
