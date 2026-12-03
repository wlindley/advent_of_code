import type { VisualizerProps } from '../../../../shared/viz';
import { CANONICAL_RAINBOW_TRACK } from '../../shared';
import { WaypointTrackVisualizer } from '../../shared/viz/WaypointTrackVisualizer';
import { solver } from '../domain';

/** Interactive waypoint track visualizer for Day 2 Part 1. */
export function FarmlandVisualizer({ rawInput }: VisualizerProps) {
  return (
    <WaypointTrackVisualizer
      rawInput={rawInput}
      solver={solver}
      track={CANONICAL_RAINBOW_TRACK}
      resetScope="2026-d02-p1"
      ruleLabel="Forward to next matching color"
    />
  );
}
