import type { CSSProperties } from 'react';
import type { LiteralInspectable, MatchsticksPolicy, StringToken, TokenKind } from '../types';

export interface TokenRibbonViewProps {
  readonly literal: LiteralInspectable;
  readonly policy: MatchsticksPolicy;
}

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

const TOKEN_COLORS: Record<TokenKind, { readonly color: string; readonly border: string; readonly bg: string }> = {
  quote: {
    color: 'var(--muted)',
    border: 'var(--border)',
    bg: 'var(--bg)',
  },
  plain: {
    color: 'var(--text)',
    border: 'var(--border)',
    bg: 'var(--surface)',
  },
  'escape-backslash': {
    color: 'var(--accent)',
    border: 'var(--accent)',
    bg: 'color-mix(in srgb, var(--accent) 10%, var(--surface))',
  },
  'escape-quote': {
    color: 'var(--accent)',
    border: 'var(--accent)',
    bg: 'color-mix(in srgb, var(--accent) 10%, var(--surface))',
  },
  'escape-hex': {
    color: 'var(--gold)',
    border: 'var(--gold)',
    bg: 'color-mix(in srgb, var(--gold) 12%, var(--surface))',
  },
};

function tokenPillStyle(kind: TokenKind): CSSProperties {
  const palette = TOKEN_COLORS[kind];
  return {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '0.2rem 0.45rem',
    borderRadius: '6px',
    border: `1px solid ${palette.border}`,
    background: palette.bg,
    color: palette.color,
    fontFamily: MONO_FONT,
    fontSize: '0.85rem',
    lineHeight: 1.25,
  };
}

function TokenPill({ token, mode }: { readonly token: StringToken; readonly mode: 'part1' | 'part2' }) {
  const subLabel = mode === 'part1' ? token.decodedDisplay || '∅' : token.encoded;
  return (
    <span style={tokenPillStyle(token.kind)} title={`${token.kind}: ${token.raw}`}>
      <strong>{token.raw}</strong>
      <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{subLabel}</span>
    </span>
  );
}

/** Renders the active string literal as color-coded token pills and transformed preview. */
export function TokenRibbonView({ literal, policy }: TokenRibbonViewProps) {
  const transformed = policy.transformedPreview(literal);
  const transformedTitle = policy.mode === 'part1' ? 'Decoded In-Memory Preview' : 'Re-encoded Literal';

  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: '8px',
        background: 'var(--surface)',
        padding: '0.75rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.65rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span className="eyebrow">Active Token Breakdown</span>
        <span className="muted" style={{ fontSize: '0.78rem' }}>
          {literal.tokens.length} tokens · {literal.escapeCount} escape(s)
        </span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
        {literal.tokens.map((token, index) => (
          <TokenPill key={`${index}-${token.raw}`} token={token} mode={policy.mode} />
        ))}
      </div>
      <div
        style={{
          borderTop: '1px solid var(--border)',
          paddingTop: '0.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '0.5rem',
          fontFamily: MONO_FONT,
          fontSize: '0.84rem',
        }}
      >
        <span>
          <span className="muted">{transformedTitle}: </span>
          <strong style={{ color: 'var(--text)' }}>{transformed || '"" (empty)'}</strong>
        </span>
        <span className="muted">
          Δ = {policy.primaryLength(literal)} − {policy.secondaryLength(literal)} ={' '}
          <strong style={{ color: 'var(--ok)' }}>{policy.delta(literal)}</strong>
        </span>
      </div>
    </div>
  );
}
