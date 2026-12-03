import type { VisualizerProps } from '../../../../shared/viz';
import { ReallocationVisualizer } from '../../shared/viz/ReallocationVisualizer';
import { solver } from '../domain';

/** Interactive cycle-length memory reallocation visualizer for AoC 2017 Day 6 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ReallocationVisualizer rawInput={rawInput} solver={solver} />;
}
