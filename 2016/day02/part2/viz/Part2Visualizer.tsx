import type { VisualizerProps } from '../../../../shared/viz';
import { KeypadVisualizer } from '../../shared/viz/KeypadVisualizer';
import { solver } from '../domain';

/** Interactive diamond-keypad visualizer for AoC 2016 Day 2 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <KeypadVisualizer rawInput={rawInput} solver={solver} />;
}
