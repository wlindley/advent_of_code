export const DEFAULT_MAX_NONCE = 50_000_000;
export const DEFAULT_MAX_TRACE_STEPS = 120;

export interface AdventCoinInput {
  readonly secretKey: string;
}

export interface MiningFrame {
  readonly stepIndex: number;
  readonly nonce: number;
  readonly digest: string;
  readonly leadingZeros: number;
  readonly targetZeros: number;
  readonly bestZerosSoFar: number;
  readonly found: boolean;
}
