import { useMemo } from 'react';
import { sampleTraceIndices } from '../../../../shared/core';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  CONWAY_CONSTANT,
  parseSeedDigits,
  runLookAndSay,
  type DigitBreakdown,
  type LookAndSayResult,
  type LookAndSayStep,
} from '../index';
import { GrowthChartCanvas } from './GrowthChartCanvas';

export interface LookAndSayVisualizerProps {
  readonly rawInput: string;
  readonly rounds: number;
}

type VizState =
  | { readonly ok: true; readonly result: LookAndSayResult; readonly steps: readonly LookAndSayStep[] }
  | { readonly ok: false; readonly message: string };

const MAX_VIZ_FRAMES = 500;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
  padding: '0.65rem 0.8rem',
} as const;
const DIGIT_COLORS: Readonly<Record<string, string>> = {
  '1': 'var(--accent)',
  '2': 'var(--ok)',
  '3': 'var(--gold)',
};

function buildVizState(rawInput: string, rounds: number): VizState {
  try {
    const result = runLookAndSay(parseSeedDigits(rawInput), rounds);
    const indices = sampleTraceIndices(result.steps.length, MAX_VIZ_FRAMES);
    const steps = indices.map((rawIdx, stepIndex) => ({ ...result.steps[rawIdx]!, stepIndex }));
    return { ok: true, result, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricTile({ eyebrow, value, sub, color }: { readonly eyebrow: string; readonly value: string | number; readonly sub: string; readonly color?: string }) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={color === undefined ? undefined : { color }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function MetricsRow({ active, finalLength, frameCount, rounds }: { readonly active: LookAndSayStep; readonly finalLength: number; readonly frameCount: number; readonly rounds: number }) {
  const ratioText = active.growthRatio === null ? '—' : active.growthRatio.toFixed(6);
  const delta = active.growthRatio === null ? null : active.growthRatio - CONWAY_CONSTANT;
  const deltaText = delta === null ? `Conway λ ≈ ${CONWAY_CONSTANT.toFixed(4)}` : `Δ from λ: ${delta >= 0 ? '+' : ''}${delta.toFixed(4)}`;
  return (
    <div className="metrics-grid">
      <MetricTile eyebrow="Round" value={`${active.round} / ${active.totalRounds}`} sub={`Frame ${active.stepIndex + 1} of ${frameCount}`} />
      <MetricTile eyebrow="Current Length" value={active.length.toLocaleString()} sub="Digits in generation" color="var(--accent)" />
      <MetricTile eyebrow="Growth Ratio" value={ratioText} sub={deltaText} color="var(--ok)" />
      <MetricTile eyebrow="Final Length" value={finalLength.toLocaleString()} sub={`After ${rounds} rounds`} color="var(--gold)" />
    </div>
  );
}

function DigitCompositionBar({ digits, total }: { readonly digits: DigitBreakdown; readonly total: number }) {
  const safeTotal = Math.max(1, total);
  const segments = [
    { label: '1s', count: digits.ones, color: 'var(--accent)' },
    { label: '2s', count: digits.twos, color: 'var(--ok)' },
    { label: '3s', count: digits.threes, color: 'var(--gold)' },
    { label: 'Other', count: digits.others, color: 'var(--muted)' },
  ];
  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.82rem' }}>
        <strong>Digit Composition</strong>
        <span className="muted" style={{ fontFamily: MONO_FONT }}>
          {segments.map((s) => `${s.label}: ${s.count.toLocaleString()}`).join(' · ')}
        </span>
      </div>
      <div style={{ display: 'flex', height: '14px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border)' }}>
        {segments.map((seg) => (
          <div key={seg.label} title={`${seg.label}: ${seg.count} (${((seg.count / safeTotal) * 100).toFixed(1)}%)`} style={{ width: `${(seg.count / safeTotal) * 100}%`, background: seg.color }} />
        ))}
      </div>
    </div>
  );
}

function DigitChip({ digit }: { readonly digit: string }) {
  return (
    <span
      style={{
        minWidth: '1.35rem',
        textAlign: 'center',
        padding: '0.1rem 0.25rem',
        borderRadius: '4px',
        border: '1px solid var(--border)',
        background: 'var(--bg)',
        color: DIGIT_COLORS[digit] ?? 'var(--text)',
        fontWeight: 700,
        fontSize: '0.82rem',
      }}
    >
      {digit}
    </span>
  );
}

function PrefixRibbon({ step }: { readonly step: LookAndSayStep }) {
  const remaining = Math.max(0, step.length - step.prefixPreview.length);
  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.82rem' }}>
        <strong>Leading Sequence Prefix</strong>
        <span className="muted" style={{ fontFamily: MONO_FONT }}>
          {step.truncated ? `First ${step.prefixPreview.length} of ${step.length.toLocaleString()}` : `${step.length} digits`}
        </span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', fontFamily: MONO_FONT }}>
        {step.prefixPreview.split('').map((ch, idx) => (
          <DigitChip key={idx} digit={ch} />
        ))}
        {step.truncated && <span className="badge" style={{ color: 'var(--muted)' }}>+{remaining.toLocaleString()} more</span>}
      </div>
    </div>
  );
}

/** Interactive Look-and-Say growth, Conway ratio, and digit-composition visualizer. */
export function LookAndSayVisualizer({ rawInput, rounds }: LookAndSayVisualizerProps) {
  const state = useMemo(() => buildVizState(rawInput, rounds), [rawInput, rounds]);
  const totalSteps = state.ok ? state.steps.length : 0;
  const playback = usePlayback(totalSteps, `${rawInput}::${rounds}`, 120);

  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">{state.message}</p>
      </div>
    );
  }

  const active = state.steps[playback.step] ?? state.steps[0]!;
  return (
    <div className="stack">
      <PlaybackControls
        step={playback.step}
        totalSteps={state.steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <MetricsRow active={active} finalLength={state.result.finalLength} frameCount={state.steps.length} rounds={rounds} />
      <GrowthChartCanvas steps={state.steps} activeRound={active.round} />
      <DigitCompositionBar digits={active.digits} total={active.length} />
      <PrefixRibbon step={active} />
    </div>
  );
}
