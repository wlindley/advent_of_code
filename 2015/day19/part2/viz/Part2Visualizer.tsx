import type { VisualizerProps } from '../../../../shared/viz';
import { SynthesisVisualizer } from '../../shared/viz/SynthesisVisualizer';

/** Interactive CYK molecular synthesis visualizer for AoC 2015 Day 19 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <SynthesisVisualizer rawInput={rawInput} />;
}
