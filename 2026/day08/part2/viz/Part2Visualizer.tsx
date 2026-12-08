import type { VisualizerProps } from '../../../../shared/viz';
import { WordPassVisualizer } from '../../shared/viz/WordPassVisualizer';
import { PART2_PASSWORD_POLICY } from '../domain';

/** Interactive Word Pass backward-lineage visualizer for 2026 Day 8 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <WordPassVisualizer rawInput={rawInput} policy={PART2_PASSWORD_POLICY} />;
}
