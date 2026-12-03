import type { VisualizerProps } from '../../../../shared/viz';
import { CANONICAL_RAINBOW_TRACK, type WaypointProgram } from '../../shared';
import { WaypointTrackVisualizer } from '../../shared/viz/WaypointTrackVisualizer';
import { rearrangeFarthestFirst, solver } from '../domain';

function rearrangeForRainbow(program: WaypointProgram): WaypointProgram {
  return rearrangeFarthestFirst(program, CANONICAL_RAINBOW_TRACK);
}

/** Interactive track and rearranged-tape visualizer for 2026 Day 2 Part 2. */
export function FarmlandVisualizer({ rawInput }: VisualizerProps) {
  return (
    <WaypointTrackVisualizer
      rawInput={rawInput}
      solver={solver}
      track={CANONICAL_RAINBOW_TRACK}
      resetScope="2026-d02-p2"
      ruleLabel="Greedy farthest-first rearranged forward steps"
      transformProgram={rearrangeForRainbow}
    />
  );
}
