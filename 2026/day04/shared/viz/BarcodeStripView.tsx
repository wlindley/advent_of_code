import type { CSSProperties, ReactElement } from 'react';
import type { BarcodeColor, BarcodePeriodResult } from '../types';

interface ColorStyle {
  readonly hex: string;
  readonly text: string;
  readonly label: string;
}

const COLOR_STYLES: Readonly<Record<BarcodeColor, ColorStyle>> = {
  r: { hex: '#dc2626', text: '#ffffff', label: 'Red' },
  o: { hex: '#c2410c', text: '#ffffff', label: 'Orange' },
  y: { hex: '#facc15', text: '#1f2328', label: 'Yellow' },
  g: { hex: '#15803d', text: '#ffffff', label: 'Green' },
  b: { hex: '#2563eb', text: '#ffffff', label: 'Blue' },
  v: { hex: '#7c3aed', text: '#ffffff', label: 'Violet' },
};

const MAX_VISIBLE_STRIPES = 96;
const STRIPE_W = 28;
const STRIPE_GAP = 4;

const STRIP_BOX_STYLE: CSSProperties = {
  border: '1px solid var(--border)',
  borderRadius: 8,
  background: 'var(--surface)',
  padding: '0.85rem',
  overflowX: 'auto',
};

const ROW_LABEL_STYLE: CSSProperties = {
  fontSize: '0.78rem',
  fontWeight: 600,
  color: 'var(--muted)',
  marginBottom: '0.35rem',
};

function stripeStyle(symbol: string, repairedWildcard: boolean, cycleStart: boolean): CSSProperties {
  const base: CSSProperties = {
    width: STRIPE_W,
    minWidth: STRIPE_W,
    height: 36,
    borderRadius: 5,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: '0.82rem',
    fontWeight: 700,
    boxSizing: 'border-box',
  };
  if (symbol === '?') {
    return {
      ...base,
      border: '2px dashed var(--muted)',
      background: 'var(--bg)',
      color: 'var(--muted)',
    };
  }
  const meta = COLOR_STYLES[symbol as BarcodeColor];
  return {
    ...base,
    background: meta.hex,
    color: meta.text,
    border: repairedWildcard ? '2px solid var(--gold)' : '1px solid var(--border)',
    boxShadow: cycleStart ? '-2px 0 0 0 var(--text)' : undefined,
  };
}

function renderSymbolRow(
  text: string,
  period: number,
  rawSource?: string,
): ReactElement[] {
  const visibleCount = Math.min(text.length, MAX_VISIBLE_STRIPES);
  const items: ReactElement[] = [];
  for (let i = 0; i < visibleCount; i += 1) {
    const ch = text[i]!;
    const isWildcardRepair = rawSource !== undefined && rawSource[i] === '?';
    const isCycleStart = i > 0 && i % period === 0;
    items.push(
      <span
        key={i}
        style={stripeStyle(ch, isWildcardRepair, isCycleStart)}
        title={`Index ${i}: ${ch === '?' ? 'illegible (?)' : COLOR_STYLES[ch as BarcodeColor].label}`}
      >
        {ch}
      </span>,
    );
  }
  return items;
}

function renderPeriodBracket(pattern: string): ReactElement {
  const visiblePattern = pattern.slice(0, MAX_VISIBLE_STRIPES);
  const bracketWidth = visiblePattern.length * STRIPE_W + Math.max(0, visiblePattern.length - 1) * STRIPE_GAP;
  return (
    <div style={{ margin: '0.55rem 0' }}>
      <div style={ROW_LABEL_STYLE}>
        Minimal Seed Pattern (p = {pattern.length}): <code>{pattern}</code>
      </div>
      <div
        style={{
          width: Math.max(bracketWidth + 12, 120),
          border: '2px solid var(--accent)',
          borderRadius: 7,
          padding: '5px',
          background: 'var(--bg)',
          display: 'inline-flex',
          gap: STRIPE_GAP,
        }}
      >
        {renderSymbolRow(visiblePattern, visiblePattern.length)}
      </div>
    </div>
  );
}

export interface BarcodeStripViewProps {
  readonly result: BarcodePeriodResult;
}

/** Visualizes a damaged rainbow barcode, its minimal seed bracket, and repaired output. */
export function BarcodeStripView({ result }: BarcodeStripViewProps) {
  const truncated = result.raw.length > MAX_VISIBLE_STRIPES;
  return (
    <div style={STRIP_BOX_STYLE}>
      <div>
        <div style={ROW_LABEL_STYLE}>Damaged Barcode (L = {result.raw.length})</div>
        <div style={{ display: 'inline-flex', gap: STRIPE_GAP }}>
          {renderSymbolRow(result.raw, result.minPeriod)}
        </div>
      </div>
      {renderPeriodBracket(result.pattern)}
      <div>
        <div style={ROW_LABEL_STYLE}>
          Reprinted Barcode (gold border = repaired <code>?</code>)
        </div>
        <div style={{ display: 'inline-flex', gap: STRIPE_GAP }}>
          {renderSymbolRow(result.repaired, result.minPeriod, result.raw)}
        </div>
      </div>
      {truncated && (
        <p className="muted" style={{ margin: '0.5rem 0 0', fontSize: '0.78rem' }}>
          Showing first {MAX_VISIBLE_STRIPES} of {result.raw.length} stripes.
        </p>
      )}
    </div>
  );
}
