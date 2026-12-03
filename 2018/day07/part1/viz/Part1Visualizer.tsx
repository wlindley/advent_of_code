import type { VisualizerProps } from '../../../../shared/viz';
import { AssemblyVisualizer } from '../../shared/viz/AssemblyVisualizer';
import { solver } from '../domain';

/** Interactive sleigh DAG ordering visualizer for AoC 2018 Day 7 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <AssemblyVisualizer rawInput={rawInput} solver={solver} />;
}
