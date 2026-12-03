import type { VisualizerProps } from '../../../../shared/viz';
import { FabricVisualizer } from '../../shared/viz/FabricVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 3 Part 2 interactive intact-claim fabric quilt visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <FabricVisualizer rawInput={rawInput} solver={solver} />;
}
