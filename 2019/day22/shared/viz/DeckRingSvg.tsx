import type { RingLayout, RingTick, ShuffleTraceFrame } from '../index';

interface DeckRingSvgProps {
  readonly frame: ShuffleTraceFrame;
  readonly layout: RingLayout;
  readonly deckSize: bigint;
}

function renderTick(tick: RingTick, layout: RingLayout) {
  const dx = (tick.point.x - layout.cx) * 0.08;
  const dy = (tick.point.y - layout.cy) * 0.08;
  return (
    <g key={String(tick.position)}>
      <line
        x1={tick.point.x - dx}
        y1={tick.point.y - dy}
        x2={tick.point.x + dx}
        y2={tick.point.y + dy}
        stroke="var(--muted)"
        strokeWidth={1.2}
      />
      <text
        x={tick.labelPoint.x}
        y={tick.labelPoint.y}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="var(--muted)"
        fontSize={10}
        fontFamily="ui-monospace, monospace"
      >
        {String(tick.position)}
      </text>
    </g>
  );
}

/** Light-mode SVG modular deck ring showing origin card, current slot, and affine parameters. */
export function DeckRingSvg({ frame, layout, deckSize }: DeckRingSvgProps) {
  const sameSpot = layout.cardId === layout.slotPosition;
  return (
    <svg
      role="img"
      aria-label={`Modular deck ring of size ${deckSize}`}
      viewBox="0 0 360 300"
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
      }}
    >
      <circle cx={layout.cx} cy={layout.cy} r={layout.radius} fill="none" stroke="var(--border)" strokeWidth={2} />
      {layout.ticks.map((tick) => renderTick(tick, layout))}
      {!sameSpot && (
        <line
          x1={layout.cardPoint.x}
          y1={layout.cardPoint.y}
          x2={layout.slotPoint.x}
          y2={layout.slotPoint.y}
          stroke="var(--accent)"
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
      )}
      <circle cx={layout.cardPoint.x} cy={layout.cardPoint.y} r={6} fill="var(--gold)" stroke="var(--surface)" strokeWidth={1.5} />
      <circle cx={layout.slotPoint.x} cy={layout.slotPoint.y} r={7} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
      <text x={layout.cx} y={layout.cy - 14} textAnchor="middle" fill="var(--muted)" fontSize={11}>
        {frame.phase.toUpperCase()}
      </text>
      <text x={layout.cx} y={layout.cy + 4} textAnchor="middle" fill="var(--text)" fontSize={12} fontFamily="ui-monospace, monospace" fontWeight={600}>
        a = {String(frame.map.a)}
      </text>
      <text x={layout.cx} y={layout.cy + 20} textAnchor="middle" fill="var(--text)" fontSize={12} fontFamily="ui-monospace, monospace" fontWeight={600}>
        b = {String(frame.map.b)}
      </text>
      <text x={14} y={288} fill="var(--gold)" fontSize={11} fontWeight={600}>
        ● Card #{String(layout.cardId)}
      </text>
      <text x={346} y={288} textAnchor="end" fill="var(--accent)" fontSize={11} fontWeight={600}>
        ● Slot #{String(layout.slotPosition)}
      </text>
    </svg>
  );
}
