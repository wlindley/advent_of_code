import type { VisualizerProps } from '../../../../shared/viz';
import { MineCartVisualizer } from '../../shared/viz/MineCartVisualizer';
import { solver } from '../domain';

/** Interactive mine cart track visualizer for AoC 2018 Day 13 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <MineCartVisualizer rawInput={rawInput} solver={solver} />;
}
