import type { VisualizerProps } from '../../../../shared/viz';
import { RETROENCABULATOR_MFCSAM_POLICY } from '../../shared';
import { MfcsamVisualizer } from '../../shared/viz/MfcsamVisualizer';

/** Interactive retroencabulator MFCSAM visualizer for AoC 2015 Day 16 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <MfcsamVisualizer rawInput={rawInput} policy={RETROENCABULATOR_MFCSAM_POLICY} />;
}
