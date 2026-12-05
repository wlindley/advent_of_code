import type { VisualizerProps } from '../../../../shared/viz';
import { MicrowaveVisualizer } from '../../shared/viz/MicrowaveVisualizer';
import { PART1_POLICY } from '../domain';

/** Interactive microwave keypad visualizer for 2026 Day 5 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <MicrowaveVisualizer rawInput={rawInput} policy={PART1_POLICY} />;
}
