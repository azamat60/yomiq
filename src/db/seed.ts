import type { Table } from 'dexie';
import { toDateKey } from '@/shared/lib/date';
import type { DayColor, Exercise, Profile, WeightLog, WorkoutDay } from './types';

/** The program the user kept in their notes, dated the day the note was last edited. */
const SEED_DATE = '2026-11-25';

type SeedExercise = [name: string, sets: number, weight: number | null, reps: string, note?: string];

const PROGRAM: Array<{ name: string; color: DayColor; exercises: SeedExercise[] }> = [
  {
    name: 'Грудь',
    color: 'teal',
    exercises: [
      ['Жим лёжа', 3, 75, '6'],
      ['Верхний блок', 3, 54, '8'],
      ['Бицепс в тренажёре Скотта', 3, 22.5, '8'],
      ['Канат над головой', 3, 47, '8-10'],
      ['Предплечья', 2, 15, '18'],
    ],
  },
  {
    name: 'Ноги',
    color: 'violet',
    exercises: [
      ['Жим ногами', 3, 120, '10'],
      ['Сгибание на внутреннюю сидя', 2, 48, '10'],
      ['Икры стоя', 2, null, '15', 'Макс + 40'],
      ['Армейский жим стоя в тренажёре', 3, 71, '8'],
      ['Разводка гантелей в стороны', 2, 10, '10'],
      ['Разведение гантелей в наклоне на задние дельты', 2, 5, '15'],
    ],
  },
  {
    name: 'Грудь',
    color: 'orange',
    exercises: [
      ['Жим в тренажёре вверх', 3, 40, '12-16'],
      ['Жим на спину гантелями на скамье', 3, 20, '14-16'],
      ['Штанга на бицепс стоя', 3, 27.5, '8'],
      ['Тяга вниз в тренажёре на трицепс', 3, 59, '8-10'],
      ['Предплечья', 2, 29, '', 'на руку'],
    ],
  },
];

function toExercise([name, sets, weight, reps, note = '']: SeedExercise): Exercise {
  return {
    id: crypto.randomUUID(),
    name,
    log: [{ date: SEED_DATE, sets, weight, reps, note }],
  };
}

export async function seedWorkouts(table: Table<WorkoutDay, string>): Promise<void> {
  if ((await table.count()) > 0) return;

  const createdAt = Date.now();
  const days: WorkoutDay[] = PROGRAM.map((day, order) => ({
    id: crypto.randomUUID(),
    name: day.name,
    color: day.color,
    order,
    exercises: day.exercises.map(toExercise),
    createdAt: createdAt + order,
  }));

  await table.bulkAdd(days);
}

/** Gives the weight chart a starting point from the weight entered at onboarding. */
export async function seedFromProfile(
  profiles: Table<Profile, number>,
  weights: Table<WeightLog, string>,
): Promise<void> {
  const profile = await profiles.toCollection().first();
  if (!profile || (await weights.count()) > 0) return;

  await weights.add({
    date: toDateKey(new Date(profile.updatedAt)),
    kg: profile.weightKg,
    createdAt: profile.updatedAt,
  });
}
