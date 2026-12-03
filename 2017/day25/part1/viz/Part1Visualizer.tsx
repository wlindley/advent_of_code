import type { VisualizerProps } from '../../../../shared/viz';
import { TuringVisualizer } from '../../shared/viz/TuringVisualizer';
import { solver } from '../domain';

/** Interactive Turing machine tape visualizer for AoC 2017 Day 25 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <TuringVisualizer rawInput={rawInput} solver={solver} />;
}
