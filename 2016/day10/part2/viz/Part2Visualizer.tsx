import type { VisualizerProps } from '../../../../shared/viz';
import { BalanceBotsVisualizer } from '../../shared/viz/BalanceBotsVisualizer';
import { solver } from '../domain';

/** Interactive Balance Bots output-bin visualizer for AoC 2016 Day 10 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <BalanceBotsVisualizer rawInput={rawInput} solver={solver} />;
}
