import type { VisualizerProps } from '../../../../shared/viz';
import { ReposeVisualizer } from '../../shared/viz/ReposeVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 4 Part 2 interactive Strategy 2 sleep-heatmap visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ReposeVisualizer rawInput={rawInput} solver={solver} />;
}
