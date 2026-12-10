import type { VisualizerProps } from '../../../../shared/viz';
import { INDIVIDUAL_ROUTING_POLICY } from '../../shared';
import { IceExpanseVisualizer } from '../../shared/viz/IceExpanseVisualizer';

/** Interactive robot shelter routing visualizer for 2026 Day 10 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <IceExpanseVisualizer rawInput={rawInput} policy={INDIVIDUAL_ROUTING_POLICY} />;
}
