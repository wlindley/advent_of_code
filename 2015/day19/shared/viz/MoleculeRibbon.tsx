import { tokenizeMolecule } from '../index';

const MAX_VISIBLE_TOKENS = 44;

export interface HighlightedTokens {
  readonly tokens: readonly string[];
  readonly highlightStart: number;
  readonly highlightLength: number;
}

/** Maps a character span in `molecule` to overlapping chemical token indices. */
export function tokenizeWithHighlight(
  molecule: string,
  charOffset: number,
  charLength: number,
): HighlightedTokens {
  const tokens = tokenizeMolecule(molecule);
  const charEnd = charOffset + charLength;
  let pos = 0;
  let highlightStart = tokens.length;
  let highlightEnd = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const tokLen = tokens[i]!.length;
    const tokEnd = pos + tokLen;
    if (tokEnd > charOffset && pos < charEnd) {
      highlightStart = Math.min(highlightStart, i);
      highlightEnd = Math.max(highlightEnd, i + 1);
    }
    pos = tokEnd;
  }

  return {
    tokens,
    highlightStart: highlightEnd > highlightStart ? highlightStart : 0,
    highlightLength: highlightEnd > highlightStart ? highlightEnd - highlightStart : 0,
  };
}

function computeWindowRange(
  total: number,
  highlightStart: number,
  highlightLength: number,
): { readonly start: number; readonly end: number } {
  if (total <= MAX_VISIBLE_TOKENS) return { start: 0, end: total };
  const center = highlightStart + Math.floor(highlightLength / 2);
  const half = Math.floor(MAX_VISIBLE_TOKENS / 2);
  const start = Math.max(0, Math.min(total - MAX_VISIBLE_TOKENS, center - half));
  return { start, end: start + MAX_VISIBLE_TOKENS };
}

export interface MoleculeRibbonProps {
  readonly label: string;
  readonly tokens: readonly string[];
  readonly highlightStart: number;
  readonly highlightLength: number;
  readonly highlightColor: string;
}

/** Light-mode windowed ribbon of element tokens highlighting the active rule span. */
export function MoleculeRibbon({
  label,
  tokens,
  highlightStart,
  highlightLength,
  highlightColor,
}: MoleculeRibbonProps) {
  const { start, end } = computeWindowRange(tokens.length, highlightStart, highlightLength);
  const slice = tokens.slice(start, end);
  const hlEnd = highlightStart + highlightLength;

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', padding: '0.6rem 0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
        <span className="eyebrow">{label}</span>
        <span className="muted" style={{ fontSize: '0.75rem' }}>{tokens.length} tokens</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.28rem', alignItems: 'center' }}>
        {start > 0 && <span className="badge muted">…{start}</span>}
        {slice.map((tok, offset) => {
          const idx = start + offset;
          const active = idx >= highlightStart && idx < hlEnd;
          return (
            <span
              key={idx}
              style={{
                display: 'inline-block',
                padding: '0.12rem 0.42rem',
                borderRadius: '5px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '0.82rem',
                fontWeight: active ? 700 : 500,
                color: 'var(--text)',
                background: active ? 'var(--bg)' : 'var(--surface)',
                border: active ? `2px solid ${highlightColor}` : '1px solid var(--border)',
              }}
            >
              {tok}
            </span>
          );
        })}
        {end < tokens.length && <span className="badge muted">+{tokens.length - end}…</span>}
      </div>
    </div>
  );
}
