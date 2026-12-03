import type { VisualizerProps } from '../../../../shared/viz';
import { ClassificationVisualizer } from '../../shared/viz/ClassificationVisualizer';
import { solver } from '../domain';

/** Interactive opcode classification visualizer for AoC 2018 Day 16 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ClassificationVisualizer rawInput={rawInput} solver={solver} />;
}
