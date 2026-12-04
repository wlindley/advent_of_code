export const DEFAULT_MAX_TRACE_STEPS = 240;

export type GiftOrderMode = 'paper' | 'ribbon';

function assertPositiveSafeInt(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError(`GiftBox dimension "${name}" must be a positive safe integer, got ${value}`);
  }
  return value;
}

/** Immutable right rectangular prism with derived wrapping-paper and ribbon geometry. */
export class GiftBox {
  readonly l: number;
  readonly w: number;
  readonly h: number;

  constructor(l: number, w: number, h: number) {
    this.l = assertPositiveSafeInt(l, 'l');
    this.w = assertPositiveSafeInt(w, 'w');
    this.h = assertPositiveSafeInt(h, 'h');
    Object.freeze(this);
  }

  get surfaceArea(): number {
    return 2 * (this.l * this.w + this.w * this.h + this.h * this.l);
  }

  get smallestSideArea(): number {
    return Math.min(this.l * this.w, this.w * this.h, this.h * this.l);
  }

  get wrappingPaperArea(): number {
    return this.surfaceArea + this.smallestSideArea;
  }

  get smallestPerimeter(): number {
    return 2 * (this.l + this.w + this.h - Math.max(this.l, this.w, this.h));
  }

  get volume(): number {
    return this.l * this.w * this.h;
  }

  get ribbonLength(): number {
    return this.smallestPerimeter + this.volume;
  }
}

export interface GiftOrderInput {
  readonly boxes: readonly GiftBox[];
}

export interface GiftOrderPolicy {
  readonly mode: GiftOrderMode;
  readonly label: string;
  readonly unit: string;
  measureBase(box: GiftBox): number;
  measureExtra(box: GiftBox): number;
  measureTotal(box: GiftBox): number;
}

export interface GiftOrderFrame {
  readonly stepIndex: number;
  readonly boxIndex: number;
  readonly totalBoxes: number;
  readonly box: GiftBox;
  readonly baseAmount: number;
  readonly extraAmount: number;
  readonly boxTotal: number;
  readonly cumulativeTotal: number;
}
