import type { VisualizerProps } from '../../../../shared/viz';
import { SignalVisualizer } from '../../shared/viz/SignalVisualizer';
import { solver } from '../domain';

/** Interactive most-common column frequency visualizer for AoC 2016 Day 6 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <SignalVisualizer rawInput={rawInput} solver={solver} />;
}
