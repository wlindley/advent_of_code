import { DuctSpelunkingSolver, OPEN_TOUR_POLICY } from '../../shared';

/** AoC 2016 Day 24 Part 1 solver computing the shortest open tour visiting every POI from `'0'`. */
export const solver = new DuctSpelunkingSolver(OPEN_TOUR_POLICY);
