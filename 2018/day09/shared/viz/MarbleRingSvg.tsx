import type { MarbleTraceFrame } from '../index';

interface MarbleRingSvgProps {
  readonly frame: MarbleTraceFrame;
  readonly policyLabel: string;
}

const SVG_W = 740;
const SVG_H = 300;
const PANEL_SPLIT_X = 492;

function marbleStrokeAndFill(
  marble: number,
  currentMarble: number,
): { readonly fill: string; readonly stroke: string; readonly textFill: string } {
  if (marble === currentMarble) {
    return { fill: 'var(--accent)', stroke: 'var(--accent)', textFill: 'var(--surface)' };
  }
  if (marble > 0 && marble % 23 === 0) {
    return { fill: 'var(--surface)', stroke: 'var(--gold)', textFill: 'var(--gold)' };
  }
  return { fill: 'var(--surface)', stroke: 'var(--border)', textFill: 'var(--text)' };
}

function CircularRingView({ frame }: { readonly frame: MarbleTraceFrame }) {
  const cx = 240;
  const cy = 152;
  const radius = 108;
  const count = frame.windowMarbles.length;

  return (
    <g>
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--border)" strokeDasharray="3 3" />
      <text x={cx} y={cy - 6} textAnchor="middle" className="chart-axis-text">
        Ring ({frame.circleSize})
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--accent)">
        Current #{frame.currentMarble}
      </text>
      {frame.windowMarbles.map((marble, index) => {
        const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        const style = marbleStrokeAndFill(marble, frame.currentMarble);
        return (
          <g key={marble}>
            <circle cx={x} cy={y} r={15} fill={style.fill} stroke={style.stroke} strokeWidth={2} />
            <text
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={style.textFill}
            >
              {marble}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function ZoomedRibbonView({ frame }: { readonly frame: MarbleTraceFrame }) {
  const marbles = frame.windowMarbles;
  const startX = 36;
  const stepX = 26;
  const points = marbles.map((_, i) => ({
    x: startX + i * stepX,
    y: i % 2 === 0 ? 116 : 188,
  }));
  const poly = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <g>
      <text x={24} y={32} className="chart-axis-text">
        Zoomed Local Window (centered on #{frame.currentMarble.toLocaleString()})
      </text>
      <text x={24} y={50} className="chart-axis-text">
        Showing {marbles.length} of {frame.circleSize.toLocaleString()} marbles in ring
      </text>
      <polyline points={poly} fill="none" stroke="var(--border)" strokeWidth={1.5} />
      {marbles.map((marble, i) => {
        const pos = points[i]!;
        const style = marbleStrokeAndFill(marble, frame.currentMarble);
        return (
          <g key={`${i}-${marble}`}>
            <rect
              x={pos.x - 23}
              y={pos.y - 13}
              width={46}
              height={26}
              rx={13}
              fill={style.fill}
              stroke={style.stroke}
              strokeWidth={marble === frame.currentMarble ? 2.2 : 1.5}
            />
            <text
              x={pos.x}
              y={pos.y + 3.5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill={style.textFill}
            >
              {marble}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function TopScoresPanel({ frame }: { readonly frame: MarbleTraceFrame }) {
  const x0 = PANEL_SPLIT_X + 18;
  const barMaxW = SVG_W - x0 - 18;
  const peak = Math.max(1, frame.highScore);

  return (
    <g>
      <line x1={PANEL_SPLIT_X} y1={16} x2={PANEL_SPLIT_X} y2={SVG_H - 16} stroke="var(--border)" />
      <text x={x0} y={32} fontSize="12" fontWeight="700" fill="var(--text)">
        Top Elf Scores
      </text>
      {frame.topScores.length === 0 ? (
        <text x={x0} y={64} className="chart-axis-text">
          No points scored yet (first at marble 23)
        </text>
      ) : (
        frame.topScores.map((entry, idx) => {
          const y = 50 + idx * 29;
          const width = Math.max(4, (entry.score / peak) * barMaxW);
          const isLeader = idx === 0;
          const isActive = entry.player === frame.activePlayer;
          const barColor = isLeader ? 'var(--ok)' : isActive ? 'var(--accent)' : 'var(--gold)';
          return (
            <g key={entry.player}>
              <text x={x0} y={y + 10} className="chart-axis-text">
                Elf #{entry.player}
              </text>
              <text x={SVG_W - 18} y={y + 10} textAnchor="end" className="chart-axis-text">
                {entry.score.toLocaleString()}
              </text>
              <rect x={x0} y={y + 14} width={barMaxW} height={7} rx={3.5} fill="var(--bg)" />
              <rect x={x0} y={y + 14} width={width} height={7} rx={3.5} fill={barColor} />
            </g>
          );
        })
      )}
    </g>
  );
}

/** Light-mode SVG rendering the marble ring (or local window ribbon) and top Elf score bars. */
export function MarbleRingSvg({ frame, policyLabel }: MarbleRingSvgProps) {
  const showFullRing = frame.circleSize <= frame.windowMarbles.length;
  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`Marble Mania (${policyLabel}) turn ${frame.marble} of ${frame.totalMarbles}`}
    >
      {showFullRing ? <CircularRingView frame={frame} /> : <ZoomedRibbonView frame={frame} />}
      <TopScoresPanel frame={frame} />
    </svg>
  );
}
