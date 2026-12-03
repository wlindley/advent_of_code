import { describe, expect, it } from 'vitest';
import { parseLobbyPlan } from './hex';
import {
  INITIAL_FLOOR_POLICY,
  LIVING_EXHIBIT_DAYS,
  LIVING_EXHIBIT_POLICY,
} from './policies';

describe('policies module', () => {
  it('defines frozen initial-floor and living-exhibit policies', () => {
    expect(LIVING_EXHIBIT_DAYS).toBe(100);
    expect(Object.isFrozen(INITIAL_FLOOR_POLICY)).toBe(true);
    expect(Object.isFrozen(LIVING_EXHIBIT_POLICY)).toBe(true);
    expect(INITIAL_FLOOR_POLICY.id).toBe('initial-floor');
    expect(INITIAL_FLOOR_POLICY.days).toBe(0);
    expect(LIVING_EXHIBIT_POLICY.id).toBe('living-exhibit');
    expect(LIVING_EXHIBIT_POLICY.days).toBe(100);
  });

  it('dispatches polymorphic trace modes for each policy', () => {
    const plan = parseLobbyPlan('esew\nnwwswee');
    const flipFrames = INITIAL_FLOOR_POLICY.trace(plan, 10);
    expect(flipFrames.length).toBe(3);
    expect(flipFrames[0]!.phase).toBe('flip');
    expect(flipFrames[2]!.blackCount).toBe(2);

    const exhibitFrames = LIVING_EXHIBIT_POLICY.trace(plan, 3);
    expect(exhibitFrames.length).toBe(3);
    expect(exhibitFrames[0]!.phase).toBe('exhibit');
    expect(exhibitFrames[2]!.step).toBe(100);
  });
});
