import type { VisualizerProps } from '../../../../shared/viz';
import { IGNORE_RED_OBJECTS_POLICY } from '../../shared';
import { AbacusVisualizer } from '../../shared/viz/AbacusVisualizer';

/** Interactive accounting ledger visualizer for AoC 2015 Day 12 Part 2 (red-object pruning). */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <AbacusVisualizer rawInput={rawInput} policy={IGNORE_RED_OBJECTS_POLICY} />;
}
