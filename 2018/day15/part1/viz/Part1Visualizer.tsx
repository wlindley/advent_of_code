import type { VisualizerProps } from '../../../../shared/viz';
import { BattleVisualizer } from '../../shared/viz/BattleVisualizer';
import { solver } from '../domain';

/** Interactive cavern combat visualizer for AoC 2018 Day 15 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <BattleVisualizer rawInput={rawInput} solver={solver} />;
}
