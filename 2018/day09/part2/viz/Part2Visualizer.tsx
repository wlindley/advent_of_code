import type { VisualizerProps } from '../../../../shared/viz';
import { MarbleVisualizer } from '../../shared/viz/MarbleVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 9 Part 2 interactive 100x-marble game visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <MarbleVisualizer rawInput={rawInput} solver={solver} />;
}
