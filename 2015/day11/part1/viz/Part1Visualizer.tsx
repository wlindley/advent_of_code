import type { VisualizerProps } from '../../../../shared/viz';
import { PasswordVisualizer } from '../../shared/viz/PasswordVisualizer';

/** Interactive odometer and policy-audit visualizer for AoC 2015 Day 11 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <PasswordVisualizer rawInput={rawInput} rotations={1} />;
}
