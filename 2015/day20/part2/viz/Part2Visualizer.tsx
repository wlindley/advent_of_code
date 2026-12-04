import type { VisualizerProps } from '../../../../shared/viz';
import { LIMITED_50_DELIVERY_POLICY } from '../../shared';
import { HouseDeliveryVisualizer } from '../../shared/viz/HouseDeliveryVisualizer';

/** Interactive 50-house-capped divisor-sieve visualizer for AoC 2015 Day 20 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <HouseDeliveryVisualizer rawInput={rawInput} policy={LIMITED_50_DELIVERY_POLICY} />;
}
