import type { VisualizerProps } from '../../../../shared/viz';
import { DuelVisualizer } from '../../shared/viz/DuelVisualizer';
import { solver } from '../domain';

/** Interactive 32-bit generator duel visualizer for AoC 2017 Day 15 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DuelVisualizer rawInput={rawInput} solver={solver} />;
}
