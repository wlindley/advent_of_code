import type { VisualizerProps } from '../../../../shared/viz';
import { PromenadeVisualizer } from '../../shared/viz/PromenadeVisualizer';
import { solver } from '../domain';

/** Interactive permutation-promenade visualizer for AoC 2017 Day 16 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <PromenadeVisualizer rawInput={rawInput} solver={solver} />;
}
