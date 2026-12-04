import type { VisualizerProps } from '../../../../shared/viz';
import { GUESTS_ONLY_POLICY } from '../../shared';
import { DinnerTableVisualizer } from '../../shared/viz/DinnerTableVisualizer';

/** Interactive circular seating visualizer for AoC 2015 Day 13 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DinnerTableVisualizer rawInput={rawInput} policy={GUESTS_ONLY_POLICY} />;
}
