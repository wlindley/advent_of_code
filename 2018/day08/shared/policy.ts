import { computeMetadataSum, computeNodeValues, traceLicenseEvaluation } from './evaluator';
import type { LicenseMode, LicenseTraceFrame, LicenseTree } from './types';

export interface LicensePolicy {
  readonly id: LicenseMode;
  readonly label: string;
  solve(tree: LicenseTree): number;
  trace(tree: LicenseTree, maxSteps: number): readonly LicenseTraceFrame[];
}

/** Part 1 policy: sum of all metadata entries across every license node. */
export const METADATA_SUM_POLICY: LicensePolicy = Object.freeze({
  id: 'metadata-sum',
  label: 'Metadata Sum',
  solve: (tree: LicenseTree) => computeMetadataSum(tree).total,
  trace: (tree: LicenseTree, maxSteps: number) =>
    traceLicenseEvaluation(tree, 'metadata-sum', maxSteps),
});

/** Part 2 policy: O(N) post-order indexed child-reference root value evaluation. */
export const ROOT_VALUE_POLICY: LicensePolicy = Object.freeze({
  id: 'root-value',
  label: 'Root Node Value',
  solve: (tree: LicenseTree) => computeNodeValues(tree).rootValue,
  trace: (tree: LicenseTree, maxSteps: number) =>
    traceLicenseEvaluation(tree, 'root-value', maxSteps),
});
