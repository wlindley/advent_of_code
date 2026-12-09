import type { VisualizerProps } from '../../../../shared/viz';
import { MainboardVisualizer } from '../../shared/viz/MainboardVisualizer';
import { SINGLE_LOOP_POLICY } from '../domain/singleLoop';

/** Interactive PCB single-loop trace deduction visualizer for 2026 Day 9 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <MainboardVisualizer rawInput={rawInput} policy={SINGLE_LOOP_POLICY} />;
}
