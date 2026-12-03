import type { VisualizerProps } from '../../../../shared/viz';
import { InventoryLeaderboardVisualizer } from '../../shared/viz/InventoryLeaderboardVisualizer';
import { solver } from '../domain';

/** Interactive step-by-step frequency bar chart visualizer for Day 1 Part 1. */
export function InventoryVisualizer({ rawInput }: VisualizerProps) {
  return (
    <InventoryLeaderboardVisualizer
      rawInput={rawInput}
      solver={solver}
      resetScope="part1"
      heading="TOP 3 MOST COMMON MULTIPLIERS (ties break by smaller ID)"
    />
  );
}
