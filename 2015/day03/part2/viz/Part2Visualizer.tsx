import type { VisualizerProps } from '../../../../shared/viz';
import { DeliveryVisualizer } from '../../shared/viz/DeliveryVisualizer';
import { solver } from '../domain';

/** Interactive Santa & Robo-Santa house-delivery visualizer for AoC 2015 Day 3 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DeliveryVisualizer rawInput={rawInput} solver={solver} />;
}
