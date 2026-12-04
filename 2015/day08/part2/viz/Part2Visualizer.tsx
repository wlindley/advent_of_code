import type { VisualizerProps } from '../../../../shared/viz';
import { ENCODE_OVERHEAD_POLICY } from '../../shared';
import { MatchsticksVisualizer } from '../../shared/viz/MatchsticksVisualizer';

/** Interactive string-literal encode-overhead visualizer for AoC 2015 Day 8 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <MatchsticksVisualizer rawInput={rawInput} policy={ENCODE_OVERHEAD_POLICY} />;
}
