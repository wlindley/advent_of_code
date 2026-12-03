import {
  MINUTES_PER_HOUR,
  type GuardSelection,
  type GuardSleepProfile,
  type GuardTraceFrame,
} from '../index';

interface SleepHeatmapSvgProps {
  readonly frame: GuardTraceFrame;
  readonly policyLabel: string;
}

const SVG_W = 720;
const LEFT_X = 76;
const GRID_W = 570;
const CELL_W = GRID_W / MINUTES_PER_HOUR;
const TOP_Y = 58;
const ROW_H = 24;
const ROW_GAP = 4;
const MAX_ROWS = 8;
const RULER_TICKS = [0, 10, 20, 30, 40, 50, 59] as const;

function pickVisibleProfiles(
  profiles: readonly GuardSleepProfile[],
  selection: GuardSelection | null,
): readonly GuardSleepProfile[] {
  const sorted = [...profiles].sort((a, b) => b.totalMinutesAsleep - a.totalMinutesAsleep);
  const top = sorted.slice(0, MAX_ROWS);
  if (selection === null || top.some((p) => p.guardId === selection.guardId)) {
    return top;
  }
  const selected = profiles.find((p) => p.guardId === selection.guardId);
  return selected ? [...top.slice(0, MAX_ROWS - 1), selected] : top;
}

function getMaxCount(profiles: readonly GuardSleepProfile[]): number {
  let max = 1;
  for (let i = 0; i < profiles.length; i += 1) {
    if (profiles[i]!.peakCount > max) max = profiles[i]!.peakCount;
  }
  return max;
}

function HeatmapRow({
  profile,
  rowIndex,
  maxCount,
  selection,
}: {
  readonly profile: GuardSleepProfile;
  readonly rowIndex: number;
  readonly maxCount: number;
  readonly selection: GuardSelection | null;
}) {
  const y = TOP_Y + rowIndex * (ROW_H + ROW_GAP);
  const isChosenGuard = selection !== null && profile.guardId === selection.guardId;

  return (
    <g>
      <text
        x={LEFT_X - 8}
        y={y + 16}
        fontSize={11}
        fontWeight={isChosenGuard ? 700 : 600}
        textAnchor="end"
        fill={isChosenGuard ? 'var(--gold)' : 'var(--text)'}
      >
        #{profile.guardId}
      </text>
      {profile.minuteCounts.map((count, minute) => {
        const isTargetCell = isChosenGuard && minute === selection.minute;
        const opacity = count === 0 ? 1 : 0.22 + 0.78 * (count / maxCount);
        const fill = count === 0 ? 'var(--surface)' : isTargetCell ? 'var(--gold)' : 'var(--accent)';
        return (
          <rect
            key={minute}
            x={LEFT_X + minute * CELL_W}
            y={y}
            width={Math.max(1, CELL_W - 0.8)}
            height={ROW_H}
            rx={1.5}
            fill={fill}
            fillOpacity={opacity}
            stroke={isTargetCell ? 'var(--gold)' : 'var(--border)'}
            strokeWidth={isTargetCell ? 1.5 : 0.5}
          />
        );
      })}
      <text
        x={LEFT_X + GRID_W + 10}
        y={y + 16}
        fontSize={11}
        fontWeight={isChosenGuard ? 700 : 500}
        fill={isChosenGuard ? 'var(--gold)' : 'var(--muted)'}
      >
        {profile.totalMinutesAsleep}m
      </text>
    </g>
  );
}

/** Light-mode 60-minute per-guard sleep intensity heatmap SVG for AoC 2018 Day 4. */
export function SleepHeatmapSvg({ frame, policyLabel }: SleepHeatmapSvgProps) {
  const visible = pickVisibleProfiles(frame.profiles, frame.selection);
  const maxCount = getMaxCount(visible);
  const rowsHeight = Math.max(1, visible.length) * (ROW_H + ROW_GAP);
  const svgH = TOP_Y + rowsHeight + 30;
  const selection = frame.selection;

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${svgH}`}
      role="img"
      aria-label={`${policyLabel} sleep heatmap at step ${frame.stepIndex + 1}`}
      className="chart-svg"
    >
      <text x={18} y={24} fontSize={12} fontWeight={700} fill="var(--text)">
        {policyLabel} — Midnight Hour (00:00–00:59)
      </text>
      <text x={SVG_W - 18} y={24} fontSize={11} fontWeight={700} textAnchor="end" fill={selection ? 'var(--ok)' : 'var(--muted)'}>
        {selection ? `Target: #${selection.guardId} @ 00:${String(selection.minute).padStart(2, '0')} (${selection.minuteSleepCount}x)` : 'Awaiting sleep intervals'}
      </text>
      {RULER_TICKS.map((tick) => (
        <text
          key={tick}
          x={LEFT_X + tick * CELL_W + CELL_W / 2}
          y={46}
          fontSize={10}
          textAnchor="middle"
          className="chart-axis-text"
        >
          {String(tick).padStart(2, '0')}
        </text>
      ))}
      {selection !== null && (
        <rect
          x={LEFT_X + selection.minute * CELL_W - 1}
          y={TOP_Y - 4}
          width={CELL_W + 2}
          height={rowsHeight + 4}
          rx={2}
          fill="var(--gold)"
          fillOpacity={0.14}
          stroke="var(--gold)"
          strokeWidth={1.5}
        />
      )}
      {visible.length === 0 ? (
        <text x={LEFT_X + GRID_W / 2} y={TOP_Y + 20} fontSize={12} textAnchor="middle" fill="var(--muted)">
          Step forward to accumulate guard sleep intervals
        </text>
      ) : (
        visible.map((profile, rowIndex) => (
          <HeatmapRow
            key={profile.guardId}
            profile={profile}
            rowIndex={rowIndex}
            maxCount={maxCount}
            selection={selection}
          />
        ))
      )}
    </svg>
  );
}
