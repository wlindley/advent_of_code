import type { VisualizerProps } from '../../../../shared/viz';
import { ShuffleVisualizer } from '../../shared/viz/ShuffleVisualizer';
import { solver } from '../domain';

/** AoC 2019 Day 22 Part 2 interactive Slam Shuffle visualizer. */
export function Visualizer({ rawInput }: VisualizerProps) {
  return <ShuffleVisualizer rawInput={rawInput} solver={solver} />;
}
