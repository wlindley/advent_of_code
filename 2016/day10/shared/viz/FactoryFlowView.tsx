import type { BotSnapshot, BotTraceFrame, OutputSnapshot, TargetRef } from '../types';

export interface FactoryFlowViewProps {
  readonly frame: BotTraceFrame;
}

const PANEL_STYLE = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
} as const;

const BOX_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '0.6rem 0.75rem',
} as const;

const GRID_WRAP_STYLE = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.4rem',
  maxHeight: '160px',
  overflowY: 'auto',
} as const;

function formatTarget(target: TargetRef): string {
  return `${target.kind === 'bot' ? 'Bot' : 'Output'} ${target.id}`;
}

function TransferBanner({ frame }: { readonly frame: BotTraceFrame }) {
  const ev = frame.event;
  if (ev === null) {
    return (
      <div style={BOX_STYLE} aria-label="Active bot transfer">
        <span className="eyebrow">Active Transfer</span>
        <p style={{ margin: '0.25rem 0 0', color: 'var(--text)' }}>
          Initial seeded state — <strong>{frame.readyQueueSize}</strong> bot(s) ready with 2 chips.
        </p>
      </div>
    );
  }

  const highlightStyle = frame.isTargetEvent
    ? { ...BOX_STYLE, borderColor: 'var(--ok)', boxShadow: '0 0 0 1px var(--ok)' }
    : BOX_STYLE;

  return (
    <div style={highlightStyle} aria-label="Active bot transfer">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span className="eyebrow" style={{ margin: 0 }}>Active Transfer</span>
        {frame.isTargetEvent && <span className="badge status-solved">Target Match</span>}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', marginTop: '0.35rem' }}>
        <strong style={{ color: 'var(--accent)' }}>Bot {ev.botId}</strong>
        <span>
          low <code style={{ color: 'var(--text)' }}>{ev.lowVal}</code> → <strong>{formatTarget(ev.lowTarget)}</strong>
        </span>
        <span style={{ color: 'var(--text-muted, var(--muted))' }}>|</span>
        <span>
          high <code style={{ color: 'var(--text)' }}>{ev.highVal}</code> → <strong>{formatTarget(ev.highTarget)}</strong>
        </span>
      </div>
    </div>
  );
}

function HoldingBotsSection({ activeBots }: { readonly activeBots: readonly BotSnapshot[] }) {
  return (
    <div style={BOX_STYLE} aria-label="Currently holding bots">
      <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
        Holding Bots ({activeBots.length})
      </span>
      {activeBots.length === 0 ? (
        <span style={{ color: 'var(--text-muted, var(--muted))', fontSize: '0.85rem' }}>
          No bots currently holding chips.
        </span>
      ) : (
        <div style={GRID_WRAP_STYLE}>
          {activeBots.map((bot) => {
            const ready = bot.chips.length === 2;
            return (
              <span
                key={bot.botId}
                className="badge"
                style={{
                  borderColor: ready ? 'var(--accent)' : 'var(--border)',
                  color: ready ? 'var(--accent)' : 'var(--text)',
                }}
              >
                Bot {bot.botId}: [{bot.chips.join(', ')}]
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

function OutputBinsSection({ outputs }: { readonly outputs: readonly OutputSnapshot[] }) {
  return (
    <div style={BOX_STYLE} aria-label="Filled output bins">
      <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
        Output Bins ({outputs.length})
      </span>
      {outputs.length === 0 ? (
        <span style={{ color: 'var(--text-muted, var(--muted))', fontSize: '0.85rem' }}>
          No chips delivered to output bins yet.
        </span>
      ) : (
        <div style={GRID_WRAP_STYLE}>
          {outputs.map((bin) => {
            const isKeyBin = bin.outputId <= 2;
            return (
              <span
                key={bin.outputId}
                className="badge"
                style={{
                  borderColor: isKeyBin ? 'var(--gold)' : 'var(--border)',
                  color: isKeyBin ? 'var(--gold)' : 'var(--text)',
                }}
              >
                Output {bin.outputId}: [{bin.chips.join(', ')}]
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Light-mode flow inspector showing active bot transfer, holding bots, and output bins. */
export function FactoryFlowView({ frame }: FactoryFlowViewProps) {
  return (
    <div style={PANEL_STYLE}>
      <TransferBanner frame={frame} />
      <HoldingBotsSection activeBots={frame.activeBots} />
      <OutputBinsSection outputs={frame.outputs} />
    </div>
  );
}
