import type { VisualizerProps } from '../../../../shared/viz';
import { WarehouseVisualizer } from '../../shared/viz/WarehouseVisualizer';
import { PREIMAGE_COUNT_POLICY } from '../domain/policy';

/** Interactive backward interval-preimage visualizer for 2026 Day 11 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <WarehouseVisualizer rawInput={rawInput} policy={PREIMAGE_COUNT_POLICY} />;
}
