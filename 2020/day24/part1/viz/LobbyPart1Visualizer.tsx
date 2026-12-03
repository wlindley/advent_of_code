import type { VisualizerProps } from '../../../../shared/viz';
import { LobbyVisualizer } from '../../shared/viz/LobbyVisualizer';
import { solver } from '../domain';

/** Interactive hexagonal floor visualizer for 2020 Day 24 Part 1. */
export function LobbyPart1Visualizer({ rawInput }: VisualizerProps) {
  return <LobbyVisualizer rawInput={rawInput} solver={solver} />;
}
