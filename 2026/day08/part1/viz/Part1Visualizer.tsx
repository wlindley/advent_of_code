import type { VisualizerProps } from '../../../../shared/viz';
import { PART1_PASSWORD_POLICY } from '../../shared';
import { WordPassVisualizer } from '../../shared/viz/WordPassVisualizer';

/** Interactive Word Pass backward-lineage visualizer for 2026 Day 8 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <WordPassVisualizer rawInput={rawInput} policy={PART1_PASSWORD_POLICY} />;
}
