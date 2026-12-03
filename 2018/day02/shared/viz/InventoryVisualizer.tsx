import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  InventorySolver,
  type BoxInventory,
  type InventoryTraceFrame,
} from '../index';
import { BoxScannerSvg } from './BoxScannerSvg';

export interface InventoryVisualizerProps<TAnswer> {
  readonly rawInput: string;
  readonly solver: InventorySolver<TAnswer>;
}

type TraceState =
  | {
      readonly ok: true;
      readonly inventory: BoxInventory;
      readonly frames: readonly InventoryTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState<TAnswer>(rawInput: string, solver: InventorySolver<TAnswer>): TraceState {
  try {
    const inventory = solver.parse(rawInput);
    const frames = solver.trace(inventory, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, inventory, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  inventory,
  sampledCount,
  policyLabel,
}: {
  readonly frame: InventoryTraceFrame;
  readonly inventory: BoxInventory;
  readonly sampledCount: number;
  readonly policyLabel: string;
}) {
  const isChecksum = frame.mode === 'checksum';
  const solved = isChecksum ? frame.scannedCount === frame.totalBoxes : frame.match !== null;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        Boxes {frame.scannedCount.toLocaleString()} / {inventory.count.toLocaleString()}
      </span>
      {isChecksum ? (
        <>
          <span className="badge">Box: {frame.currentId}</span>
          <span className="badge">2x: {frame.twoCount}</span>
          <span className="badge">3x: {frame.threeCount}</span>
          <span className={solved ? 'badge status-solved' : 'badge'}>
            Checksum: {(frame.twoCount * frame.threeCount).toLocaleString()}
          </span>
        </>
      ) : (
        <>
          <span className="badge">Col: {(frame.columnIndex ?? 0) + 1}</span>
          <span className={solved ? 'badge status-solved' : 'badge'}>
            {frame.match ? `Common: ${frame.match.commonLetters}` : 'Status: Scanning Columns'}
          </span>
        </>
      )}
      {inventory.count > sampledCount && isChecksum && (
        <span className="muted">
          Sampled {sampledCount} of {inventory.count.toLocaleString()} boxes
        </span>
      )}
    </div>
  );
}

/** Shared interactive inventory inspector visualizer for AoC 2018 Day 2 Parts 1 and 2. */
export function InventoryVisualizer<TAnswer>({ rawInput, solver }: InventoryVisualizerProps<TAnswer>) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 140);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <TelemetryBadges
        frame={frame}
        inventory={traceState.inventory}
        sampledCount={frames.length}
        policyLabel={solver.policyLabel}
      />
      <BoxScannerSvg frame={frame} policyLabel={solver.policyLabel} />
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
