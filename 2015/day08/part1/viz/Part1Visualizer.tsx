import type { VisualizerProps } from '../../../../shared/viz';
import { DECODE_OVERHEAD_POLICY } from '../../shared';
import { MatchsticksVisualizer } from '../../shared/viz/MatchsticksVisualizer';

/** Interactive string-literal decode-overhead visualizer for AoC 2015 Day 8 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <MatchsticksVisualizer rawInput={rawInput} policy={DECODE_OVERHEAD_POLICY} />;
}
