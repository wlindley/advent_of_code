import type { VisualizerProps } from '../../../../shared/viz';
import { INCLUDE_ALL_OBJECTS_POLICY } from '../../shared';
import { AbacusVisualizer } from '../../shared/viz/AbacusVisualizer';

/** Interactive accounting ledger visualizer for AoC 2015 Day 12 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <AbacusVisualizer rawInput={rawInput} policy={INCLUDE_ALL_OBJECTS_POLICY} />;
}
