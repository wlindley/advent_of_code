import { describe, expect, it } from 'vitest';
import {
  CutInstruction,
  DealIncrementInstruction,
  DealNewStackInstruction,
  ShuffleScript,
  parseShuffleScript,
} from './instructions';

function applyDeckOrder(script: ShuffleScript, deckSize: bigint): bigint[] {
  const map = script.compose(deckSize);
  const deck = new Array<bigint>(Number(deckSize));
  for (let card = 0n; card < deckSize; card += 1n) {
    deck[Number(map.apply(card))] = card;
  }
  return deck;
}

describe('shuffle instructions and script parser', () => {
  it('constructs frozen polymorphic instructions and maps them to affine transforms', () => {
    const rev = new DealNewStackInstruction();
    const cutPos = new CutInstruction(3n);
    const cutNeg = new CutInstruction(-4n);
    const inc = new DealIncrementInstruction(3n);

    expect(Object.isFrozen(rev)).toBe(true);
    expect(rev.kind).toBe('deal-new-stack');
    expect(rev.label).toBe('deal into new stack');
    expect(applyDeckOrder(new ShuffleScript([rev]), 10n)).toEqual([9n, 8n, 7n, 6n, 5n, 4n, 3n, 2n, 1n, 0n]);

    expect(cutPos.kind).toBe('cut');
    expect(cutPos.label).toBe('cut 3');
    expect(applyDeckOrder(new ShuffleScript([cutPos]), 10n)).toEqual([3n, 4n, 5n, 6n, 7n, 8n, 9n, 0n, 1n, 2n]);

    expect(cutNeg.label).toBe('cut -4');
    expect(applyDeckOrder(new ShuffleScript([cutNeg]), 10n)).toEqual([6n, 7n, 8n, 9n, 0n, 1n, 2n, 3n, 4n, 5n]);

    expect(inc.kind).toBe('deal-increment');
    expect(inc.label).toBe('deal with increment 3');
    expect(applyDeckOrder(new ShuffleScript([inc]), 10n)).toEqual([0n, 7n, 4n, 1n, 8n, 5n, 2n, 9n, 6n, 3n]);
    expect(() => new DealIncrementInstruction(0n)).toThrow(RangeError);
    expect(() => new DealIncrementInstruction(-2n)).toThrow(RangeError);
  });

  it('parses shuffle scripts, composes multi-step decks, and rejects invalid inputs', () => {
    const raw = [
      'deal into new stack',
      '',
      '  cut -2  ',
      'deal with increment 7\r',
      'cut 8',
      'cut -4',
      'deal with increment 7',
      'cut 3',
      'deal with increment 9',
      'deal with increment 3',
      'cut -1',
    ].join('\n');

    const script = parseShuffleScript(raw);
    expect(Object.isFrozen(script)).toBe(true);
    expect(script.length).toBe(10);
    expect(applyDeckOrder(script, 10n)).toEqual([9n, 2n, 5n, 8n, 1n, 4n, 7n, 0n, 3n, 6n]);

    expect(() => new ShuffleScript([])).toThrow(RangeError);
    expect(() => parseShuffleScript('  \n  ')).toThrow(RangeError);
    expect(() => parseShuffleScript('deal with increment 0')).toThrow(RangeError);
    expect(() => parseShuffleScript('deal with increment -5')).toThrow(RangeError);
    expect(() => parseShuffleScript('shuffle randomly')).toThrow(SyntaxError);
  });
});
