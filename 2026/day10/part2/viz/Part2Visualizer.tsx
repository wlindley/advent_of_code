import type { VisualizerProps } from '../../../../shared/viz';
import { IceExpanseVisualizer } from '../../shared/viz/IceExpanseVisualizer';
import { BROADCAST_ROUTING_POLICY } from '../domain/broadcast';

/** Interactive broadcast robot evacuation visualizer for 2026 Day 10 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <IceExpanseVisualizer rawInput={rawInput} policy={BROADCAST_ROUTING_POLICY} />;
}
