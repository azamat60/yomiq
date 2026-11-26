import type { Exercise, WorkoutDay } from '@/db/types';
import { haptic } from '@/shared/lib/haptics';
import { formatSigned } from '@/shared/lib/number';
import { useT } from '@/shared/i18n';
import { DAY_COLOR_VALUE } from './constants';
import { currentSet, dayTint, formatLoad, formatVolume, weightProgress } from './utils';

export function ExerciseList({ day, onPick }: { day: WorkoutDay; onPick: (exercise: Exercise) => void }) {
  const t = useT();

  if (!day.exercises.length) {
    return <p className="py-8 text-center text-[14px] text-faint">{t.workouts.empty}</p>;
  }

  return (
    <ul className="overflow-hidden rounded-card border border-line bg-surface">
      {day.exercises.map((exercise, index) => (
        <ExerciseRow
          key={exercise.id}
          day={day}
          index={index}
          exercise={exercise}
          onPick={() => onPick(exercise)}
        />
      ))}
    </ul>
  );
}

type RowProps = { day: WorkoutDay; index: number; exercise: Exercise; onPick: () => void };

function ExerciseRow({ day, index, exercise, onPick }: RowProps) {
  const t = useT();
  const set = currentSet(exercise);
  const progress = weightProgress(exercise.log);

  return (
    <li className="border-b border-line last:border-b-0">
      <button
        onClick={() => {
          haptic('tap');
          onPick();
        }}
        className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2"
      >
        <span
          className="tnum grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold"
          style={{ background: dayTint(day.color, 18), color: DAY_COLOR_VALUE[day.color] }}
        >
          {index + 1}
        </span>

        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15.5px] leading-snug font-medium">{exercise.name}</span>
          {set && (
            <span className="tnum text-[13px] text-muted">
              {formatVolume(set, t)}
              {set.note && <span className="text-faint"> · {set.note}</span>}
            </span>
          )}
        </span>

        {set && set.weight !== null && (
          <span className="flex shrink-0 flex-col items-end">
            <span className="tnum text-[17px] font-semibold">{formatLoad(set, t)}</span>
            {progress !== null && (
              <span className={progress > 0 ? 'tnum text-[12px] font-medium text-accent' : 'tnum text-[12px] font-medium text-warn'}>
                {formatSigned(progress, 2)}
              </span>
            )}
          </span>
        )}
      </button>
    </li>
  );
}
