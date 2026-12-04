import type { VisualizerProps } from '../../../../shared/viz';
import { VaultGridVisualizer } from '../../shared/viz/VaultGridVisualizer';
import { solver } from '../domain';

/** Interactive MD5-vault longest-path visualizer for AoC 2016 Day 17 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <VaultGridVisualizer rawInput={rawInput} solver={solver} />;
}
