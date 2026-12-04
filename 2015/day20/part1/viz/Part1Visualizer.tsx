import type { VisualizerProps } from '../../../../shared/viz';
import { UNLIMITED_DELIVERY_POLICY } from '../../shared';
import { HouseDeliveryVisualizer } from '../../shared/viz/HouseDeliveryVisualizer';

/** Interactive record-climbing visualizer for AoC 2015 Day 20 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <HouseDeliveryVisualizer rawInput={rawInput} policy={UNLIMITED_DELIVERY_POLICY} />;
}
