import type { VisualizerProps } from '../../../../shared/viz';
import { LOCAL_DEGREE_POLICY } from '../../shared';
import { MainboardVisualizer } from '../../shared/viz/MainboardVisualizer';

/** Interactive PCB trace deduction visualizer for 2026 Day 9 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <MainboardVisualizer rawInput={rawInput} policy={LOCAL_DEGREE_POLICY} />;
}
