import type { VisualizerProps } from '../../../../shared/viz';
import { DEFAULT_PLAYER_CONFIG, NORMAL_POLICY } from '../../shared';
import { WizardBattleVisualizer } from '../../shared/viz/WizardBattleVisualizer';

/** Interactive visualizer for AoC 2015 Day 22 Part 1 (Normal difficulty). */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <WizardBattleVisualizer
      input={rawInput}
      policy={NORMAL_POLICY}
      playerConfig={DEFAULT_PLAYER_CONFIG}
    />
  );
}
