import type { VisualizerProps } from '../../../../shared/viz';
import { TowerVisualizer } from '../../shared/viz/TowerVisualizer';
import { solver } from '../domain';

/** Interactive tower-root visualizer for AoC 2017 Day 7 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <TowerVisualizer rawInput={rawInput} solver={solver} />;
}
