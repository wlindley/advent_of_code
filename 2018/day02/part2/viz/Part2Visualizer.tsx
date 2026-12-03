import type { VisualizerProps } from '../../../../shared/viz';
import { InventoryVisualizer } from '../../shared/viz/InventoryVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 2 Part 2 interactive prototype-box diff visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <InventoryVisualizer rawInput={rawInput} solver={solver} />;
}
