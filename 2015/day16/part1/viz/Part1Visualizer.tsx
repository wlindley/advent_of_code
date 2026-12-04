import type { VisualizerProps } from '../../../../shared/viz';
import { EXACT_MFCSAM_POLICY } from '../../shared';
import { MfcsamVisualizer } from '../../shared/viz/MfcsamVisualizer';

/** Interactive MFCSAM Aunt Sue audit visualizer for AoC 2015 Day 16 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <MfcsamVisualizer rawInput={rawInput} policy={EXACT_MFCSAM_POLICY} />;
}
