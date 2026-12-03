import type { VisualizerProps } from '../../../../shared/viz';
import { AssemblyVisualizer } from '../../shared/viz/AssemblyVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 7 Part 2 interactive 5-worker parallel DAG visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <AssemblyVisualizer rawInput={rawInput} solver={solver} />;
}
