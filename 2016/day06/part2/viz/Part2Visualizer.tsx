import type { VisualizerProps } from '../../../../shared/viz';
import { SignalVisualizer } from '../../shared/viz/SignalVisualizer';
import { solver } from '../domain';

/** Interactive least-common column frequency visualizer for AoC 2016 Day 6 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <SignalVisualizer rawInput={rawInput} solver={solver} />;
}
