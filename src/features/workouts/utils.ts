import type { DayColor, Exercise, ExerciseSet } from '@/db/types';
import type { Dict } from '@/shared/i18n';
import { formatDecimal } from '@/shared/lib/number';
import { DAY_COLOR_VALUE, HEAVY_STEP_KG, LIGHT_STEP_KG, LIGHT_WEIGHT_KG, SELECTED_DAY_KEY } from './constants';

export function currentSet(exercise: Exercise): ExerciseSet | undefined {
  return exercise.log.at(-1);
}

/** Weight gained since the previous snapshot that had a numeric weight. */
export function weightProgress(log: ExerciseSet[]): number | null {
  const weights = log.map((set) => set.weight).filter((weight): weight is number => weight !== null);
  if (weights.length < 2 || log.at(-1)?.weight === null) return null;

  const delta = (weights.at(-1) ?? 0) - (weights.at(-2) ?? 0);

  return delta === 0 ? null : delta;
}

export function formatVolume(set: ExerciseSet, t: Dict): string {
  return set.reps ? `${set.sets} × ${set.reps}` : t.workouts.setsCount(set.sets);
}

export function formatLoad(set: ExerciseSet, t: Dict): string {
  return set.weight === null ? '' : `${formatDecimal(set.weight, 2)} ${t.body.kg}`;
}

export function weightStep(weight: number): number {
  return weight < LIGHT_WEIGHT_KG ? LIGHT_STEP_KG : HEAVY_STEP_KG;
}

export function dayTint(color: DayColor, percent: number): string {
  return `color-mix(in srgb, ${DAY_COLOR_VALUE[color]} ${percent}%, transparent)`;
}

export function readSelectedDay(): string | null {
  try {
    return localStorage.getItem(SELECTED_DAY_KEY);
  } catch {
    return null;
  }
}

export function storeSelectedDay(id: string): void {
  try {
    localStorage.setItem(SELECTED_DAY_KEY, id);
  } catch {
    // Only a convenience — the first day opens instead.
  }
}
