import type { DayColor } from '@/db/types';

/** Mid-tone hues that read on both the dark and the light background. */
export const DAY_COLOR_VALUE: Record<DayColor, string> = {
  teal: '#22c7b0',
  violet: '#c45cf2',
  orange: '#f5922f',
  sky: '#3fa9f5',
  rose: '#f0587f',
};

export const SETS_MIN = 1;
export const SETS_MAX = 10;

/** Dumbbells go up a kilo at a time; plates and machine stacks by 2.5. */
export const LIGHT_WEIGHT_KG = 20;
export const LIGHT_STEP_KG = 1;
export const HEAVY_STEP_KG = 2.5;

export const SELECTED_DAY_KEY = 'yomiq:workout-day';
