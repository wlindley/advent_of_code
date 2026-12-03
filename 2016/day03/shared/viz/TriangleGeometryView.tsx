import type { TriangleTraceFrame } from '../index';

function ValidTriangleSvg({ a, b, c }: { readonly a: number; readonly b: number; readonly c: number }) {
  const xApex = (a * a + c * c - b * b) / (2 * c);
  const yApex = Math.sqrt(Math.max(0, a * a - xApex * xApex));
  const scale = Math.min(300 / c, 120 / Math.max(yApex, c * 0.15));
  const basePx = c * scale;
  const xLeft = (420 - basePx) / 2;
  const xRight = xLeft + basePx;
  const yBase = 172;
  const pxApex = xLeft + xApex * scale;
  const pyApex = yBase - yApex * scale;
  const points = `${xLeft},${yBase} ${xRight},${yBase} ${pxApex},${pyApex}`;

  return (
    <g>
      <polygon points={points} fill="rgba(26, 127, 55, 0.12)" stroke="var(--ok)" strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={xLeft} cy={yBase} r={4} fill="var(--ok)" />
      <circle cx={xRight} cy={yBase} r={4} fill="var(--ok)" />
      <circle cx={pxApex} cy={pyApex} r={4} fill="var(--ok)" />
      <text x={(xLeft + pxApex) / 2 - 10} y={(yBase + pyApex) / 2 - 6} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--text)">
        a = {a}
      </text>
      <text x={(xRight + pxApex) / 2 + 10} y={(yBase + pyApex) / 2 - 6} textAnchor="start" fontSize={12} fontWeight={700} fill="var(--text)">
        b = {b}
      </text>
      <text x={(xLeft + xRight) / 2} y={yBase + 20} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--text)">
        c = {c}
      </text>
    </g>
  );
}

function InvalidTriangleSvg({
  a,
  b,
  c,
  margin,
}: {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly margin: number;
}) {
  const scale = 300 / c;
  const xLeft = 60;
  const xRight = 360;
  const yArms = 98;
  const yBase = 154;
  const xGapLeft = xLeft + a * scale;
  const xGapRight = xRight - b * scale;

  return (
    <g>
      <line x1={xLeft} y1={yArms} x2={xLeft} y2={yBase} stroke="var(--border)" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1={xRight} y1={yArms} x2={xRight} y2={yBase} stroke="var(--border)" strokeWidth={1.5} strokeDasharray="3 3" />
      <line x1={xLeft} y1={yBase} x2={xRight} y2={yBase} stroke="var(--text)" strokeWidth={3} strokeLinecap="round" />
      <line x1={xLeft} y1={yArms} x2={xGapLeft} y2={yArms} stroke="var(--accent)" strokeWidth={3.5} strokeLinecap="round" />
      <line x1={xGapRight} y1={yArms} x2={xRight} y2={yArms} stroke="var(--gold)" strokeWidth={3.5} strokeLinecap="round" />
      {margin < 0 && (
        <line x1={xGapLeft} y1={yArms} x2={xGapRight} y2={yArms} stroke="var(--err)" strokeWidth={2.5} strokeDasharray="5 4" />
      )}
      <circle cx={xLeft} cy={yArms} r={4} fill="var(--accent)" />
      <circle cx={xGapLeft} cy={yArms} r={3.5} fill="var(--accent)" />
      <circle cx={xGapRight} cy={yArms} r={3.5} fill="var(--gold)" />
      <circle cx={xRight} cy={yArms} r={4} fill="var(--gold)" />
      <text x={(xLeft + xGapLeft) / 2} y={yArms - 12} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent)">
        a = {a}
      </text>
      <text x={(xGapRight + xRight) / 2} y={yArms - 12} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--gold)">
        b = {b}
      </text>
      <text x={210} y={yArms + 20} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--err)">
        {margin < 0 ? `Gap: ${-margin} (a + b < c)` : 'Degenerate: a + b = c (zero area)'}
      </text>
      <text x={210} y={yBase + 20} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--text)">
        c = {c}
      </text>
    </g>
  );
}

function TallyBar({
  checkedCount,
  totalCandidates,
  validSoFar,
}: {
  readonly checkedCount: number;
  readonly totalCandidates: number;
  readonly validSoFar: number;
}) {
  const invalidSoFar = checkedCount - validSoFar;
  const validPct = totalCandidates > 0 ? (validSoFar / totalCandidates) * 100 : 0;
  const invalidPct = totalCandidates > 0 ? (invalidSoFar / totalCandidates) * 100 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600 }}>
        <span style={{ color: 'var(--ok)' }}>Valid: {validSoFar}</span>
        <span className="muted">Checked: {checkedCount} / {totalCandidates}</span>
        <span style={{ color: 'var(--err)' }}>Invalid: {invalidSoFar}</span>
      </div>
      <div
        role="img"
        aria-label={`Tally bar: ${validSoFar} valid, ${invalidSoFar} invalid out of ${totalCandidates}`}
        style={{
          display: 'flex',
          height: '10px',
          width: '100%',
          borderRadius: '999px',
          overflow: 'hidden',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
        }}
      >
        <div style={{ width: `${validPct}%`, background: 'var(--ok)', transition: 'width 120ms ease' }} />
        <div style={{ width: `${invalidPct}%`, background: 'var(--err)', transition: 'width 120ms ease' }} />
      </div>
    </div>
  );
}

/** Interactive SVG triangle-inequality geometry sketch and running tally bar. */
export function TriangleGeometryView({ frame }: { readonly frame: TriangleTraceFrame }) {
  const { current, checkedCount, totalCandidates, validSoFar } = frame;
  const [a, b, c] = current.sortedSides;

  return (
    <div
      className="stack"
      style={{
        maxWidth: '520px',
        padding: '0.9rem',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        background: 'var(--bg)',
      }}
    >
      <svg
        viewBox="0 0 420 205"
        role="img"
        aria-label={`Triangle candidate (${a}, ${b}, ${c}): ${current.isValid ? 'valid' : 'invalid'}`}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
        }}
      >
        {current.isValid ? (
          <ValidTriangleSvg a={a} b={b} c={c} />
        ) : (
          <InvalidTriangleSvg a={a} b={b} c={c} margin={current.margin} />
        )}
      </svg>
      <TallyBar checkedCount={checkedCount} totalCandidates={totalCandidates} validSoFar={validSoFar} />
    </div>
  );
}
