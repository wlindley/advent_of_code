import type { VisualizerProps } from '../../../../shared/viz';
import { StarsVisualizer } from '../../shared/viz/StarsVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 10 Part 2 interactive star-alignment seconds visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <StarsVisualizer rawInput={rawInput} solver={solver} />;
}
