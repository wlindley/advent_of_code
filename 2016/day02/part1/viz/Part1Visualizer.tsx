import type { VisualizerProps } from '../../../../shared/viz';
import { KeypadVisualizer } from '../../shared/viz/KeypadVisualizer';
import { solver } from '../domain';

/** Interactive keypad visualizer for AoC 2016 Day 2 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <KeypadVisualizer rawInput={rawInput} solver={solver} />;
}
