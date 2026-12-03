import type { CSSProperties } from 'react';
import type { ChecksumTraceFrame, RowEvaluation } from '../index';

export interface SpreadsheetViewProps {
  readonly frame: ChecksumTraceFrame;
}

const WRAP_STYLE: CSSProperties = {
  overflow: 'auto',
  maxHeight: '420px',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
};

const TABLE_STYLE: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.84rem',
  fontVariantNumeric: 'tabular-nums',
};

const HEADER_STYLE: CSSProperties = {
  position: 'sticky',
  top: 0,
  zIndex: 1,
  background: 'var(--bg)',
  color: 'var(--muted)',
  fontWeight: 600,
  padding: '0.45rem 0.6rem',
  borderBottom: '1px solid var(--border)',
  textAlign: 'right',
  whiteSpace: 'nowrap',
};

const BASE_CELL: CSSProperties = {
  padding: '0.4rem 0.6rem',
  borderBottom: '1px solid var(--border)',
  borderRight: '1px solid var(--border)',
  textAlign: 'right',
  color: 'var(--text)',
  whiteSpace: 'nowrap',
};

function getCellStyle(colIndex: number, evaluation: RowEvaluation | undefined, isActive: boolean): CSSProperties {
  if (evaluation === undefined) return isActive ? { ...BASE_CELL, background: 'var(--bg)' } : BASE_CELL;
  if (colIndex === evaluation.primaryCol) {
    return {
      ...BASE_CELL,
      background: 'color-mix(in srgb, var(--gold) 16%, var(--surface))',
      boxShadow: 'inset 0 0 0 1px var(--gold)',
      fontWeight: 700,
    };
  }
  if (colIndex === evaluation.secondaryCol) {
    return {
      ...BASE_CELL,
      background: 'color-mix(in srgb, var(--accent) 14%, var(--surface))',
      boxShadow: 'inset 0 0 0 1px var(--accent)',
      fontWeight: 700,
    };
  }
  return BASE_CELL;
}

/** Light-mode spreadsheet matrix highlighting each row's selected pair and equation. */
export function SpreadsheetView({ frame }: SpreadsheetViewProps) {
  const maxCols = frame.grid.reduce((acc, row) => Math.max(acc, row.length), 0);
  const primaryLabel = frame.mode === 'min-max-diff' ? 'Max' : 'Dividend';
  const secondaryLabel = frame.mode === 'min-max-diff' ? 'Min' : 'Divisor';
  const activeRowIndex = frame.activeRow === null ? -1 : frame.activeRow.rowIndex;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>{primaryLabel}</span>
        <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>{secondaryLabel}</span>
        <span className="muted">Active row outlined in accent</span>
      </div>
      <div style={WRAP_STYLE}>
        <table style={TABLE_STYLE} aria-label="Corruption checksum spreadsheet">
          <thead>
            <tr>
              <th style={{ ...HEADER_STYLE, textAlign: 'left' }}>Row</th>
              {Array.from({ length: maxCols }, (_, col) => (
                <th key={col} style={HEADER_STYLE}>C{col + 1}</th>
              ))}
              <th style={{ ...HEADER_STYLE, textAlign: 'left' }}>Row Value</th>
            </tr>
          </thead>
          <tbody>
            {frame.grid.map((row, rowIndex) => {
              const evaluation = frame.completedRows[rowIndex];
              const isActive = rowIndex === activeRowIndex;
              return (
                <tr key={rowIndex} style={isActive ? { outline: '2px solid var(--accent)', outlineOffset: '-2px' } : undefined}>
                  <td style={{ ...HEADER_STYLE, position: 'static', textAlign: 'left', borderRight: '1px solid var(--border)' }}>
                    {rowIndex + 1}
                  </td>
                  {Array.from({ length: maxCols }, (_, col) => (
                    <td key={col} style={getCellStyle(col, evaluation, isActive)}>
                      {col < row.length ? row[col]!.toLocaleString() : ''}
                    </td>
                  ))}
                  <td
                    style={{
                      padding: '0.4rem 0.65rem',
                      borderBottom: '1px solid var(--border)',
                      color: evaluation === undefined ? 'var(--muted)' : isActive ? 'var(--accent)' : 'var(--ok)',
                      fontWeight: evaluation === undefined ? 400 : 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {evaluation === undefined ? '—' : evaluation.expression}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
