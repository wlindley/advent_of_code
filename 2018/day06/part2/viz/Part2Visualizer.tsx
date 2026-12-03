import type { VisualizerProps } from '../../../../shared/viz';
import { ChronalVisualizer } from '../../shared/viz/ChronalVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 6 Part 2 interactive safe-region contour visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ChronalVisualizer rawInput={rawInput} solver={solver} />;
}
