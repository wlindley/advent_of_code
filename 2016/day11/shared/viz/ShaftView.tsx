import type { CSSProperties } from 'react';
import { FLOOR_COUNT, type FacilityItemRef, type FacilityTraceFrame } from '../types';

export interface ShaftViewProps {
  readonly frame: FacilityTraceFrame;
}

const PANEL_STYLE: CSSProperties = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
};

const BOX_STYLE: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '0.55rem 0.75rem',
};

function findShieldedElements(items: readonly FacilityItemRef[]): ReadonlySet<string> {
  const gens = new Set<string>();
  const chips = new Set<string>();
  for (const item of items) {
    if (item.kind === 'generator') gens.add(item.element);
    else chips.add(item.element);
  }
  const shielded = new Set<string>();
  for (const element of gens) {
    if (chips.has(element)) shielded.add(element);
  }
  return shielded;
}

function ItemPill({ item, isShielded, isCarried }: {
  readonly item: FacilityItemRef;
  readonly isShielded: boolean;
  readonly isCarried: boolean;
}) {
  const kindColor = item.kind === 'generator' ? 'var(--accent)' : 'var(--gold)';
  const style: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.2rem 0.5rem',
    borderRadius: '999px',
    border: `1.5px solid ${isShielded ? 'var(--ok)' : kindColor}`,
    background: isCarried ? 'color-mix(in srgb, var(--accent) 12%, var(--surface))' : 'var(--surface)',
    color: 'var(--text)',
    fontSize: '0.8rem',
    fontWeight: 600,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  };
  return (
    <span style={style} title={`${item.element} ${item.kind}${isShielded ? ' (shielded pair)' : ''}`}>
      <span style={{ color: kindColor }}>{item.kind === 'generator' ? 'G' : 'M'}</span>
      <span>{item.shortLabel}</span>
      {isShielded && <span style={{ color: 'var(--ok)' }}>✓</span>}
    </span>
  );
}

function StepNarration({ frame }: { readonly frame: FacilityTraceFrame }) {
  const { move } = frame;
  return (
    <div style={BOX_STYLE} aria-label="Elevator step narration">
      <span className="eyebrow">Step Narration</span>
      <p style={{ margin: '0.25rem 0 0', color: 'var(--text)', fontSize: '0.9rem' }}>
        {move === null ? (
          <>Step 0 / {frame.totalSteps}: Initial layout — elevator starts on <strong>F{frame.elevator + 1}</strong>.</>
        ) : (
          <>
            Step {move.step} / {frame.totalSteps}: <strong>F{move.fromFloor + 1} → F{move.toFloor + 1}</strong>{' '}
            carrying <strong>{move.carried.map((item) => item.shortLabel).join(' + ')}</strong>
          </>
        )}
      </p>
    </div>
  );
}

function FloorRow({ floorIndex, items, hasElevator, frame }: {
  readonly floorIndex: number;
  readonly items: readonly FacilityItemRef[];
  readonly hasElevator: boolean;
  readonly frame: FacilityTraceFrame;
}) {
  const shielded = findShieldedElements(items);
  const carriedLabels = new Set(frame.move ? frame.move.carried.map((c) => c.shortLabel) : []);
  const rowStyle: CSSProperties = {
    ...BOX_STYLE,
    display: 'grid',
    gridTemplateColumns: '3rem minmax(9.5rem, auto) 1fr',
    alignItems: 'center',
    gap: '0.65rem',
    borderColor: hasElevator ? 'var(--accent)' : floorIndex === FLOOR_COUNT - 1 ? 'var(--ok)' : 'var(--border)',
  };
  const carStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    padding: '0.25rem 0.45rem',
    borderRadius: '6px',
    border: `1px solid ${hasElevator ? 'var(--accent)' : 'var(--border)'}`,
    background: hasElevator ? 'color-mix(in srgb, var(--accent) 10%, var(--surface))' : 'var(--bg)',
    color: hasElevator ? 'var(--accent)' : 'var(--text-muted, var(--muted))',
    fontSize: '0.78rem',
    fontWeight: 600,
  };

  return (
    <div style={rowStyle} aria-label={`Floor ${floorIndex + 1}`}>
      <strong style={{ color: floorIndex === FLOOR_COUNT - 1 ? 'var(--ok)' : 'var(--text)', fontSize: '0.95rem' }}>
        F{floorIndex + 1}
      </strong>
      <div style={carStyle}>
        <span>{hasElevator ? '[E]' : '·'}</span>
        <span>
          {hasElevator && frame.move
            ? frame.move.carried.map((item) => item.shortLabel).join(', ')
            : hasElevator ? 'Ready' : 'Shaft'}
        </span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
        {items.length === 0 ? (
          <span style={{ color: 'var(--text-muted, var(--muted))', fontSize: '0.82rem' }}>Empty</span>
        ) : (
          items.map((item) => (
            <ItemPill
              key={item.shortLabel}
              item={item}
              isShielded={shielded.has(item.element)}
              isCarried={hasElevator && carriedLabels.has(item.shortLabel)}
            />
          ))
        )}
        {shielded.size > 0 && (
          <span className="badge status-solved" style={{ marginLeft: 'auto' }}>
            {shielded.size} shielded
          </span>
        )}
      </div>
    </div>
  );
}

/** Light-mode four-floor containment shaft view with elevator car and shielded pair markers. */
export function ShaftView({ frame }: ShaftViewProps) {
  return (
    <div style={PANEL_STYLE}>
      <StepNarration frame={frame} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {[3, 2, 1, 0].map((floorIndex) => (
          <FloorRow
            key={floorIndex}
            floorIndex={floorIndex}
            items={frame.floors[floorIndex]!}
            hasElevator={frame.elevator === floorIndex}
            frame={frame}
          />
        ))}
      </div>
    </div>
  );
}
