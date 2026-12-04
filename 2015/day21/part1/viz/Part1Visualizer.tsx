import type { VisualizerProps } from '../../../../shared/viz';
import { CHEAPEST_VICTORY_POLICY, PLAYER_MAX_HP } from '../../shared';
import { RpgShopVisualizer } from '../../shared/viz/RpgShopVisualizer';

/** Interactive visualizer for AoC 2015 Day 21 Part 1 (cheapest winning loadout). */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <RpgShopVisualizer rawInput={rawInput} policy={CHEAPEST_VICTORY_POLICY} playerHp={PLAYER_MAX_HP} />;
}
