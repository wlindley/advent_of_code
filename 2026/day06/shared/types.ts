/** Zero-based row/column coordinate inside an unfolded square light grid. */
export interface GridCoord {
  readonly row: number;
  readonly col: number;
}

/** Undirected adjacency map from light ID to its connected orthogonal neighbors. */
export type LightGraph = ReadonlyMap<string, ReadonlySet<string>>;

/** Structural phase of a light placement during grid unfolding. */
export type PlacementPhase = 'corner' | 'top-edge' | 'left-edge' | 'interior';

/** Read-only snapshot of a sampled grid-unfolding step for UI playback. */
export interface UnfoldTraceStep {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly side: number;
  readonly placedCount: number;
  readonly totalLights: number;
  readonly activeLightId: string;
  readonly activeRow: number;
  readonly activeCol: number;
  readonly phase: PlacementPhase;
  readonly answerSoFar: string;
}
