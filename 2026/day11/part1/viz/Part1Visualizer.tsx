import type { VisualizerProps } from '../../../../shared/viz';
import { PART1_WAREHOUSE_POLICY } from '../../shared';
import { WarehouseVisualizer } from '../../shared/viz/WarehouseVisualizer';

/** Interactive accumulator trajectory visualizer for 2026 Day 11 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <WarehouseVisualizer rawInput={rawInput} policy={PART1_WAREHOUSE_POLICY} />;
}
