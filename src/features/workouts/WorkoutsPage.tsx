import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Exercise, WorkoutDay } from '@/db/types';
import { listWorkoutDays } from '@/db/repository';
import { haptic } from '@/shared/lib/haptics';
import { useT } from '@/shared/i18n';
import { Button } from '@/shared/ui/Button';
import { IconMore, IconPlus, IconWorkout } from '@/shared/ui/icons';
import { DAY_COLOR_VALUE } from './constants';
import { DaySheet } from './DaySheet';
import { DayTabs } from './DayTabs';
import { ExerciseList } from './ExerciseList';
import { ExerciseSheet } from './ExerciseSheet';
import { readSelectedDay, storeSelectedDay } from './utils';

type DayEditor = { day: WorkoutDay | null } | null;
type ExerciseEditor = { exercise: Exercise | null } | null;

export function WorkoutsPage() {
  const t = useT();
  const days = useLiveQuery(listWorkoutDays, [], undefined);
  const [selectedId, setSelectedId] = useState(readSelectedDay);
  const [dayEditor, setDayEditor] = useState<DayEditor>(null);
  const [exerciseEditor, setExerciseEditor] = useState<ExerciseEditor>(null);

  const dayIndex = Math.max(0, days?.findIndex((day) => day.id === selectedId) ?? 0);
  const day = days?.[dayIndex];

  const select = (id: string) => {
    setSelectedId(id);
    storeSelectedDay(id);
  };

  // The sheet keeps a stale copy while it animates out after a delete.
  const picked = exerciseEditor?.exercise;
  const exercise = (picked && day?.exercises.find((item) => item.id === picked.id)) ?? picked ?? null;

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl">
        <h1 className="mb-3 text-[24px] font-bold tracking-tight">{t.workouts.title}</h1>
        {days && days.length > 0 && (
          <DayTabs
            days={days}
            selectedId={day?.id}
            onSelect={select}
            onAdd={() => setDayEditor({ day: null })}
          />
        )}
      </header>

      {days && !days.length && <NoDays onAdd={() => setDayEditor({ day: null })} />}

      {day && (
        <div className="flex flex-col gap-4 px-4 py-5">
          <DayHeader day={day} index={dayIndex} onEdit={() => setDayEditor({ day })} />
          <ExerciseList day={day} onPick={(item) => setExerciseEditor({ exercise: item })} />
          <Button variant="secondary" block onClick={() => setExerciseEditor({ exercise: null })}>
            <IconPlus size={18} />
            {t.workouts.addExercise}
          </Button>
        </div>
      )}

      <DaySheet
        open={dayEditor !== null}
        day={dayEditor?.day ?? null}
        onClose={() => setDayEditor(null)}
        onCreated={select}
      />

      {day && (
        <ExerciseSheet
          day={day}
          exercise={exercise}
          open={exerciseEditor !== null}
          onClose={() => setExerciseEditor(null)}
        />
      )}
    </div>
  );
}

function DayHeader({ day, index, onEdit }: { day: WorkoutDay; index: number; onEdit: () => void }) {
  const t = useT();

  return (
    <div className="flex items-center gap-2 px-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[12.5px] font-semibold uppercase" style={{ color: DAY_COLOR_VALUE[day.color] }}>
          {t.workouts.day(index + 1)}
        </span>
        <h2 className="truncate text-[21px] font-bold tracking-tight">{day.name}</h2>
      </div>

      <button
        onClick={() => {
          haptic('tap');
          onEdit();
        }}
        aria-label={t.workouts.dayActions}
        className="grid size-10 shrink-0 place-items-center rounded-full text-muted active:bg-surface-2"
      >
        <IconMore size={22} />
      </button>
    </div>
  );
}

function NoDays({ onAdd }: { onAdd: () => void }) {
  const t = useT();

  return (
    <div className="flex flex-col items-center gap-4 px-4 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-faint">
        <IconWorkout size={24} />
      </span>
      <p className="max-w-[16rem] text-[14.5px] leading-relaxed text-muted">{t.workouts.noDays}</p>
      <Button variant="secondary" onClick={onAdd}>
        <IconPlus size={18} />
        {t.workouts.addDay}
      </Button>
    </div>
  );
}
