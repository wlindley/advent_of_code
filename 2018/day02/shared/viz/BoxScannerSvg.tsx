import { countFrequencies } from '../../../../shared/core';
import type { BoxMatchResult, InventoryTraceFrame } from '../index';

interface BoxScannerSvgProps {
  readonly frame: InventoryTraceFrame;
  readonly policyLabel: string;
}

const SVG_W = 680;
const SVG_H = 264;
const PANEL_X = 24;
const PANEL_Y = 42;
const PANEL_W = 632;
const PANEL_H = 192;

function getFreqTone(count: number): { readonly fill: string; readonly stroke: string; readonly label: string } {
  if (count === 2) {
    return { fill: 'var(--accent)', stroke: 'var(--accent)', label: '2x' };
  }
  if (count === 3) {
    return { fill: 'var(--gold)', stroke: 'var(--gold)', label: '3x' };
  }
  return { fill: 'var(--border)', stroke: 'var(--muted)', label: `${count}x` };
}

function ChecksumBarcode({ frame }: { readonly frame: InventoryTraceFrame }) {
  const entries = [...countFrequencies(frame.currentId).entries()];
  const maxCols = Math.min(entries.length, 18);
  const gap = 4;
  const colW = Math.min(30, (PANEL_W - 32 - gap * Math.max(0, maxCols - 1)) / Math.max(1, maxCols));
  const startX = PANEL_X + (PANEL_W - (colW * maxCols + gap * Math.max(0, maxCols - 1))) / 2;
  const baseY = PANEL_Y + PANEL_H - 36;
  const barUnit = 26;

  return (
    <g>
      <text x={PANEL_X + 14} y={PANEL_Y + 22} fontSize={12} fontWeight={700} fill="var(--text)">
        Box ID: {frame.currentId}
      </text>
      <text x={PANEL_X + PANEL_W - 14} y={PANEL_Y + 22} fontSize={11} fontWeight={600} textAnchor="end" fill="var(--muted)">
        2x={frame.twoCount} · 3x={frame.threeCount} · Product={(frame.twoCount * frame.threeCount).toLocaleString()}
      </text>
      {entries.slice(0, maxCols).map(([letter, count], idx) => {
        const tone = getFreqTone(count);
        const h = Math.min(96, count * barUnit);
        const x = startX + idx * (colW + gap);
        const y = baseY - h;
        return (
          <g key={letter}>
            <rect x={x} y={y} width={colW} height={h} rx={4} fill={tone.fill} opacity={count === 2 || count === 3 ? 0.9 : 0.65} />
            <text x={x + colW / 2} y={y - 6} fontSize={10} fontWeight={700} textAnchor="middle" fill={tone.stroke}>
              {tone.label}
            </text>
            <text x={x + colW / 2} y={baseY + 16} fontSize={12} fontWeight={700} textAnchor="middle" fill="var(--text)">
              {letter}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function renderDiffCell(
  charA: string,
  charB: string,
  x: number,
  cellW: number,
  isDiff: boolean,
  isActiveCol: boolean,
) {
  const fill = isDiff ? 'var(--err)' : isActiveCol ? 'var(--accent)' : 'var(--ok)';
  const stroke = isDiff ? 'var(--err)' : 'var(--border)';
  return (
    <g>
      <rect x={x} y={PANEL_Y + 60} width={cellW} height={36} rx={5} fill="var(--surface)" stroke={stroke} strokeWidth={isDiff || isActiveCol ? 2 : 1} />
      <text x={x + cellW / 2} y={PANEL_Y + 83} fontSize={14} fontWeight={700} textAnchor="middle" fill={fill}>
        {charA}
      </text>
      <rect x={x} y={PANEL_Y + 108} width={cellW} height={36} rx={5} fill="var(--surface)" stroke={stroke} strokeWidth={isDiff || isActiveCol ? 2 : 1} />
      <text x={x + cellW / 2} y={PANEL_Y + 131} fontSize={14} fontWeight={700} textAnchor="middle" fill={fill}>
        {charB}
      </text>
    </g>
  );
}

function PrototypeDiffRibbon({ frame }: { readonly frame: InventoryTraceFrame }) {
  const match: BoxMatchResult | null = frame.match;
  const topId = match ? match.firstId : frame.currentId;
  const botId = match ? match.secondId : frame.currentId;
  const maxChars = Math.min(topId.length, 26);
  const gap = 3;
  const cellW = Math.min(24, (PANEL_W - 32 - gap * Math.max(0, maxChars - 1)) / Math.max(1, maxChars));
  const startX = PANEL_X + (PANEL_W - (cellW * maxChars + gap * Math.max(0, maxChars - 1))) / 2;

  return (
    <g>
      <text x={PANEL_X + 14} y={PANEL_Y + 24} fontSize={12} fontWeight={700} fill="var(--text)">
        {match ? `Matched Pair (#${match.firstIndex + 1} vs #${match.secondIndex + 1})` : `Scanning Wildcard Column ${(frame.columnIndex ?? 0) + 1}`}
      </text>
      <text x={PANEL_X + PANEL_W - 14} y={PANEL_Y + 24} fontSize={11} fontWeight={700} textAnchor="end" fill={match ? 'var(--ok)' : 'var(--muted)'}>
        {match ? `Common: ${match.commonLetters}` : `Diff Check @ col ${(frame.columnIndex ?? 0) + 1}`}
      </text>
      {topId
        .slice(0, maxChars)
        .split('')
        .map((ch, idx) => (
          <g key={idx}>
            {renderDiffCell(
              ch,
              botId[idx] ?? ch,
              startX + idx * (cellW + gap),
              cellW,
              match !== null && idx === match.diffPos,
              frame.columnIndex === idx,
            )}
          </g>
        ))}
      {topId.length > maxChars && (
        <text x={PANEL_X + PANEL_W / 2} y={PANEL_Y + 168} fontSize={11} textAnchor="middle" fill="var(--muted)">
          Showing first {maxChars} of {topId.length} characters
        </text>
      )}
    </g>
  );
}

/** Light-mode SVG barcode & character-diff inspector for AoC 2018 Day 2. */
export function BoxScannerSvg({ frame, policyLabel }: BoxScannerSvgProps) {
  const isChecksum = frame.mode === 'checksum';
  const statusText = isChecksum
    ? `Checksum: ${(frame.twoCount * frame.threeCount).toLocaleString()}`
    : frame.match
      ? `Common: ${frame.match.commonLetters}`
      : `Column ${(frame.columnIndex ?? 0) + 1}`;

  return (
    <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} role="img" aria-label={`${policyLabel} inspector at step ${frame.stepIndex + 1}`} className="chart-svg">
      <text x={PANEL_X} y={26} fontSize={12} fontWeight={700} fill="var(--text)">
        {policyLabel} Inspector
      </text>
      <text x={PANEL_X + PANEL_W} y={26} fontSize={12} fontWeight={700} textAnchor="end" fill={frame.match ? 'var(--ok)' : 'var(--accent)'}>
        {statusText}
      </text>
      <rect x={PANEL_X} y={PANEL_Y} width={PANEL_W} height={PANEL_H} rx={8} fill="var(--bg)" stroke="var(--border)" />
      {isChecksum ? <ChecksumBarcode frame={frame} /> : <PrototypeDiffRibbon frame={frame} />}
      <text x={PANEL_X} y={252} fontSize={11} fill="var(--muted)">
        {isChecksum ? 'Blue = 2x repeat · Gold = 3x repeat' : 'Green = matching char · Red = single differing column'}
      </text>
      <text x={PANEL_X + PANEL_W} y={252} fontSize={11} fontWeight={600} textAnchor="end" fill="var(--text)">
        Boxes: {frame.scannedCount.toLocaleString()} / {frame.totalBoxes.toLocaleString()}
      </text>
    </svg>
  );
}
