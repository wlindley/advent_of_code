import type { VisualizerProps } from '../../../../shared/viz';
import { RegisterVisualizer } from '../../shared/viz/RegisterVisualizer';
import { solver } from '../domain';

/** Interactive register-bank visualizer for AoC 2017 Day 8 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <RegisterVisualizer rawInput={rawInput} solver={solver} />;
}
