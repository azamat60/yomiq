import type { Goal, WeightLog } from '@/db/types';
import { shiftDateKey, toDateKey } from '@/shared/lib/date';
import { DELTA_TONE, GOAL_DIRECTION, RANGE_DAYS, type DeltaTone, type WeightRange } from './constants';

export function deltaTone(delta: number, goal: Goal | undefined): DeltaTone {
  const direction = goal ? GOAL_DIRECTION[goal] : 0;
  if (!direction || Math.abs(delta) < 0.05) return DELTA_TONE.neutral;

  return Math.sign(delta) === direction ? DELTA_TONE.good : DELTA_TONE.bad;
}

/** Logs come newest first; the chart wants oldest first inside the range. */
export function logsInRange(logs: WeightLog[], range: WeightRange): WeightLog[] {
  const days = RANGE_DAYS[range];
  const from = days === null ? '' : shiftDateKey(toDateKey(), -days);

  return logs.filter((log) => log.date >= from).reverse();
}

export type WeightStats = {
  start: number;
  current: number;
  change: number;
  lowest: number;
  highest: number;
};

export function weightStats(points: WeightLog[]): WeightStats | null {
  const first = points.at(0);
  const last = points.at(-1);
  if (!first || !last) return null;

  const values = points.map((point) => point.kg);

  return {
    start: first.kg,
    current: last.kg,
    change: last.kg - first.kg,
    lowest: Math.min(...values),
    highest: Math.max(...values),
  };
}
