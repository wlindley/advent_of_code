# 2018 Day 8 Shared License Tree Domain

## Consumer Guide

- **`parseLicenseTokens(raw)` / `parseLicenseTree(raw)`**: Iteratively parses whitespace-separated non-negative integers into an immutable `LicenseTree` of frozen `LicenseNode`s with `[startToken, endToken)` token spans.
- **`computeMetadataSum(tree)`**: Part 1 post-order sum of every node's metadata entries.
- **`computeNodeValues(tree)`**: Part 2 single-pass `O(N)` iterative post-order evaluation of indexed child references (with leaf nodes equal to `ownMetadataSum` and out-of-range/zero indices ignored).
- **`MemoryManeuverSolver` & Policies**: `METADATA_SUM_POLICY` (Part 1) and `ROOT_VALUE_POLICY` (Part 2), with bounded `trace()` snapshots via `sampleTraceIndices`.

## Maintainer Guide

- Pure TypeScript modules (`types.ts`, `parser.ts`, `evaluator.ts`, `policy.ts`, `solver.ts`, `index.ts`) have zero React/DOM imports and never import from `viz/`.
- Both parsing and post-order evaluation use explicit stacks so arbitrary tree depths cannot overflow the JS call stack.
- `viz/` (`LicenseTreeSvg.tsx`, `LicenseVisualizer.tsx`) renders a full node-link tree for `<= 40` nodes and switches to a depth-profile + ancestry/span view for large trees, using `PlaybackControls` bounded to `DEFAULT_MAX_TRACE_STEPS`.
