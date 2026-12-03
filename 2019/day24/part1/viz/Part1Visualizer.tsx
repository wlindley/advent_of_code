import type { VisualizerProps } from '../../../../shared/viz';
import { ErisVisualizer } from '../../shared/viz/ErisVisualizer';
import { solver } from '../domain';

/** AoC 2019 Day 24 Part 1 interactive Eris biodiversity visualizer. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ErisVisualizer rawInput={rawInput} solver={solver} />;
}
