import type { VisualizerProps } from '../../../../shared/viz';
import { BalanceBotsVisualizer } from '../../shared/viz/BalanceBotsVisualizer';
import { solver } from '../domain';

/** Interactive Balance Bots comparator visualizer for AoC 2016 Day 10 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <BalanceBotsVisualizer rawInput={rawInput} solver={solver} />;
}
