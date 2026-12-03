import type { VisualizerProps } from '../../../../shared/viz';
import { ImmuneSystemVisualizer } from '../../shared/viz/ImmuneSystemVisualizer';
import { solver } from '../domain';

/** Interactive unboosted combat visualizer for AoC 2018 Day 24 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ImmuneSystemVisualizer rawInput={rawInput} solver={solver} />;
}
