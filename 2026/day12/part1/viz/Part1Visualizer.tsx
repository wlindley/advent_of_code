import type { VisualizerProps } from '../../../../shared/viz';
import { PART1_WORKSHOP_POLICY } from '../../shared';
import { WorkshopVisualizer } from '../../shared/viz/WorkshopVisualizer';

/** Interactive recursive-expansion shortest-path visualizer for 2026 Day 12 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <WorkshopVisualizer rawInput={rawInput} policy={PART1_WORKSHOP_POLICY} />;
}
