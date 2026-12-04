import type { VisualizerProps } from '../../../../shared/viz';
import { DeliveryVisualizer } from '../../shared/viz/DeliveryVisualizer';
import { solver } from '../domain';

/** Interactive house-delivery grid visualizer for AoC 2015 Day 3 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DeliveryVisualizer rawInput={rawInput} solver={solver} />;
}
