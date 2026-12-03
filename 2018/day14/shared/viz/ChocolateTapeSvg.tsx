import type { RecipeTraceFrame } from '../index';

interface ChocolateTapeSvgProps {
  readonly frame: RecipeTraceFrame;
  readonly targetText: string;
}

const SVG_W = 740;
const SVG_H = 196;
const COLS = 12;
const TILE_W = 50;
const TILE_H = 44;
const GAP_X = 8;
const START_X = 26;
const ROW_YS = [38, 108] as const;

function tilePalette(highlighted: boolean): {
  readonly fill: string;
  readonly stroke: string;
  readonly strokeWidth: number;
  readonly digitFill: string;
} {
  if (highlighted) {
    return {
      fill: 'color-mix(in srgb, var(--gold) 12%, var(--surface))',
      stroke: 'var(--gold)',
      strokeWidth: 2.25,
      digitFill: 'var(--gold)',
    };
  }
  return {
    fill: 'var(--surface)',
    stroke: 'var(--border)',
    strokeWidth: 1.5,
    digitFill: 'var(--text)',
  };
}

function RecipeTile({
  digit,
  index,
  slot,
  frame,
}: {
  readonly digit: number;
  readonly index: number;
  readonly slot: number;
  readonly frame: RecipeTraceFrame;
}) {
  const col = slot % COLS;
  const row = Math.floor(slot / COLS);
  const x = START_X + col * (TILE_W + GAP_X);
  const y = ROW_YS[row]!;
  const isElf1 = index === frame.elf1;
  const isElf2 = index === frame.elf2;
  const highlighted =
    frame.highlightStart !== null &&
    index >= frame.highlightStart &&
    index < frame.highlightStart + frame.highlightLength;
  const palette = tilePalette(highlighted);

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={TILE_W}
        height={TILE_H}
        rx={6}
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth={palette.strokeWidth}
      />
      <text x={x + 5} y={y + 11} className="chart-axis-text" fontSize="9">
        #{index}
      </text>
      <text
        x={x + TILE_W / 2}
        y={y + 33}
        textAnchor="middle"
        fontSize="18"
        fontWeight="700"
        fill={palette.digitFill}
      >
        {digit}
      </text>
      {isElf1 && (
        <text x={x + 14} y={y + TILE_H + 12} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent)">
          (E1)
        </text>
      )}
      {isElf2 && (
        <text x={x + 36} y={y + TILE_H + 12} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ok)">
          [E2]
        </text>
      )}
    </g>
  );
}

/** Light-mode SVG ribbon displaying the local hot chocolate scoreboard window and elf pointers. */
export function ChocolateTapeSvg({ frame, targetText }: ChocolateTapeSvgProps) {
  const windowEnd = frame.windowStart + frame.windowDigits.length - 1;
  const modeNote = frame.mode === 'next-ten' ? `After ${targetText}` : `Seq "${targetText}"`;
  const statusText = frame.answerSoFar === null ? 'Simulating rounds...' : `Solved: ${frame.answerSoFar}`;

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`Recipe scoreboard window from index ${frame.windowStart} to ${windowEnd}`}
    >
      <text x={START_X} y={22} className="chart-axis-text">
        Window #{frame.windowStart.toLocaleString()}..#{windowEnd.toLocaleString()} of{' '}
        {frame.recipeCount.toLocaleString()} recipes ({modeNote})
      </text>
      {frame.windowDigits.map((digit, slot) => (
        <RecipeTile
          key={frame.windowStart + slot}
          digit={digit}
          index={frame.windowStart + slot}
          slot={slot}
          frame={frame}
        />
      ))}
      <text x={START_X} y={184} className="chart-axis-text">
        Elf 1 @ #{frame.elf1.toLocaleString()} | Elf 2 @ #{frame.elf2.toLocaleString()}
      </text>
      <text
        x={SVG_W - START_X}
        y={184}
        textAnchor="end"
        fontSize="11"
        fontWeight="700"
        fill={frame.answerSoFar === null ? 'var(--muted)' : 'var(--gold)'}
      >
        {statusText}
      </text>
    </svg>
  );
}
