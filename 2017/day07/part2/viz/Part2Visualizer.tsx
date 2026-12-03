import type { VisualizerProps } from '../../../../shared/viz';
import { TowerVisualizer } from '../../shared/viz/TowerVisualizer';
import { solver } from '../domain';

/** Interactive tower-balance visualizer for AoC 2017 Day 7 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <TowerVisualizer rawInput={rawInput} solver={solver} />;
}
