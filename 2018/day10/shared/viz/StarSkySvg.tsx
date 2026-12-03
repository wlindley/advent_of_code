import type { SkyBounds, StarTraceFrame } from '../index';

interface StarSkySvgProps {
  readonly frame: StarTraceFrame;
}

const SVG_W = 740;
const SVG_H = 300;
const PAD_X = 24;
const TOP_Y = 44;
const INNER_W = SVG_W - PAD_X * 2;
const INNER_H = SVG_H - TOP_Y - 20;

interface SkyViewport {
  readonly scale: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly boxW: number;
  readonly boxH: number;
}

function computeViewport(bounds: SkyBounds): SkyViewport {
  const spanX = Math.max(1, bounds.width);
  const spanY = Math.max(1, bounds.height);
  const scale = Math.min(INNER_W / spanX, INNER_H / spanY);
  const boxW = spanX * scale;
  const boxH = spanY * scale;
  return {
    scale,
    offsetX: PAD_X + (INNER_W - boxW) / 2,
    offsetY: TOP_Y + (INNER_H - boxH) / 2,
    boxW,
    boxH,
  };
}

function SkyHeader({ frame }: { readonly frame: StarTraceFrame }) {
  const left = frame.isAligned
    ? `t = ${frame.time.toLocaleString()}s · Aligned`
    : `t = ${frame.time.toLocaleString()}s · Converging to t* = ${frame.alignedTime.toLocaleString()}s`;
  const right =
    frame.decodedMessage !== null
      ? `Sky Message: ${frame.decodedMessage}`
      : `Bounds: ${frame.bounds.width.toLocaleString()} × ${frame.bounds.height.toLocaleString()}`;
  return (
    <g>
      <text x={PAD_X} y={26} fontSize="12" fontWeight="700" fill={frame.isAligned ? 'var(--ok)' : 'var(--text)'}>
        {left}
      </text>
      <text x={SVG_W - PAD_X} y={26} textAnchor="end" fontSize="12" fontWeight="700" fill={frame.decodedMessage !== null ? 'var(--gold)' : 'var(--muted)'}>
        {right}
      </text>
      <line x1={PAD_X} y1={35} x2={SVG_W - PAD_X} y2={35} stroke="var(--border)" />
    </g>
  );
}

function AlignedPixelTiles({ frame, view }: { readonly frame: StarTraceFrame; readonly view: SkyViewport }) {
  const tileSize = Math.max(2.5, Math.min(18, view.scale) * 0.84);
  const half = tileSize / 2;
  return (
    <g>
      {frame.points.map(([px, py], idx) => {
        const cx = view.offsetX + (px - frame.bounds.minX + 0.5) * view.scale;
        const cy = view.offsetY + (py - frame.bounds.minY + 0.5) * view.scale;
        return (
          <rect key={idx} x={cx - half} y={cy - half} width={tileSize} height={tileSize} rx={2} fill="var(--gold)" stroke="var(--text)" strokeWidth={0.75} />
        );
      })}
    </g>
  );
}

function ConvergingStarDots({
  frame,
  view,
}: {
  readonly frame: StarTraceFrame;
  readonly view: SkyViewport;
}) {
  return (
    <g>
      {frame.points.map(([px, py], idx) => {
        const cx = view.offsetX + (px - frame.bounds.minX + 0.5) * view.scale;
        const cy = view.offsetY + (py - frame.bounds.minY + 0.5) * view.scale;
        return (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={2.8}
            fill="var(--accent)"
            fillOpacity={0.82}
          />
        );
      })}
    </g>
  );
}

/** Light-mode SVG plotting converging star trajectories and aligned gold sky glyphs. */
export function StarSkySvg({ frame }: StarSkySvgProps) {
  const view = computeViewport(frame.bounds);
  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`Starfield at t=${frame.time}s (${frame.bounds.width} by ${frame.bounds.height})`}
    >
      <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="var(--surface)" />
      <SkyHeader frame={frame} />
      <rect
        x={view.offsetX}
        y={view.offsetY}
        width={view.boxW}
        height={view.boxH}
        rx={4}
        fill="var(--bg)"
        stroke={frame.isAligned ? 'var(--gold)' : 'var(--border)'}
        strokeWidth={frame.isAligned ? 1.5 : 1}
        strokeDasharray={frame.isAligned ? undefined : '4 3'}
      />
      {frame.isAligned ? (
        <AlignedPixelTiles frame={frame} view={view} />
      ) : (
        <ConvergingStarDots frame={frame} view={view} />
      )}
    </svg>
  );
}
