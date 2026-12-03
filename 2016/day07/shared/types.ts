export type SegmentKind = 'supernet' | 'hypernet';

export interface IpSegment {
  readonly kind: SegmentKind;
  readonly text: string;
}

export interface Ipv7Address {
  readonly raw: string;
  readonly segments: readonly IpSegment[];
}

export type Ipv7Mode = 'tls' | 'ssl';

export interface ProtocolEvaluation {
  readonly supported: boolean;
  readonly supernetMatches: readonly string[];
  readonly hypernetMatches: readonly string[];
  readonly reason: string;
}

export interface Ipv7ProtocolPolicy {
  readonly mode: Ipv7Mode;
  evaluate(address: Ipv7Address): ProtocolEvaluation;
}

export interface Ipv7TraceFrame {
  readonly step: number;
  readonly totalAddresses: number;
  readonly address: Ipv7Address;
  readonly evaluation: ProtocolEvaluation;
  readonly supportedSoFar: number;
}

export const DEFAULT_MAX_TRACE_STEPS = 500;
