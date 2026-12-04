import type { VisualizerProps } from '../../../../shared/viz';
import { DEFAULT_PLAYER_CONFIG, HARD_POLICY } from '../../shared';
import { WizardBattleVisualizer } from '../../shared/viz/WizardBattleVisualizer';

/** Interactive visualizer for AoC 2015 Day 22 Part 2 (Hard difficulty). */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <WizardBattleVisualizer
      input={rawInput}
      policy={HARD_POLICY}
      playerConfig={DEFAULT_PLAYER_CONFIG}
    />
  );
}
