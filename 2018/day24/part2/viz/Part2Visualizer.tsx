import type { VisualizerProps } from '../../../../shared/viz';
import { ImmuneSystemVisualizer } from '../../shared/viz/ImmuneSystemVisualizer';
import { solver } from '../domain';

/** Interactive minimum-boost combat visualizer for AoC 2018 Day 24 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ImmuneSystemVisualizer rawInput={rawInput} solver={solver} />;
}
