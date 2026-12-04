import type { VisualizerProps } from '../../../../shared/viz';
import { VaultGridVisualizer } from '../../shared/viz/VaultGridVisualizer';
import { solver } from '../domain';

/** Interactive MD5-vault shortest-path visualizer for AoC 2016 Day 17 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <VaultGridVisualizer rawInput={rawInput} solver={solver} />;
}
