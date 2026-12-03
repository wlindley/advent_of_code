import type { VisualizerProps } from '../../../../shared/viz';
import { ClassificationVisualizer } from '../../shared/viz/ClassificationVisualizer';
import { solver } from '../domain';

/** Interactive opcode deduction & execution visualizer for AoC 2018 Day 16 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ClassificationVisualizer rawInput={rawInput} solver={solver} />;
}
