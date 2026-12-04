import type { VisualizerProps } from '../../../../shared/viz';
import { PLAYER_MAX_HP, PRICIEST_DEFEAT_POLICY } from '../../shared';
import { RpgShopVisualizer } from '../../shared/viz/RpgShopVisualizer';

/** Interactive priciest-defeat equipment visualizer for AoC 2015 Day 21 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <RpgShopVisualizer
      rawInput={rawInput}
      policy={PRICIEST_DEFEAT_POLICY}
      playerHp={PLAYER_MAX_HP}
    />
  );
}
