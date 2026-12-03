import type { VisualizerProps } from '../../../../shared/viz';
import { ErisVisualizer } from '../../shared/viz/ErisVisualizer';
import { solver } from '../domain';

/** AoC 2019 Day 24 Part 2 interactive recursive Eris visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ErisVisualizer rawInput={rawInput} solver={solver} />;
}
