import type { Goal } from '@/db/types';

export const WEIGHT_VIEW = { log: 'log', chart: 'chart' } as const;
export type WeightView = keyof typeof WEIGHT_VIEW;

export const WEIGHT_RANGE = { month: 'month', quarter: 'quarter', year: 'year', all: 'all' } as const;
export type WeightRange = keyof typeof WEIGHT_RANGE;

export const RANGE_DAYS: Record<WeightRange, number | null> = {
  month: 30,
  quarter: 91,
  year: 365,
  all: null,
};

export const DELTA_TONE = { good: 'good', bad: 'bad', neutral: 'neutral' } as const;
export type DeltaTone = keyof typeof DELTA_TONE;

export const DELTA_CLASS: Record<DeltaTone, string> = {
  good: 'text-accent',
  bad: 'text-warn',
  neutral: 'text-muted',
};

/** Which direction counts as progress for each goal; maintain has none. */
export const GOAL_DIRECTION: Record<Goal, -1 | 0 | 1> = {
  lose: -1,
  maintain: 0,
  gain: 1,
};

/** Keeps a mistyped "785" from landing in the chart as a real weigh-in. */
export const WEIGHT_MIN_KG = 20;
export const WEIGHT_MAX_KG = 350;
