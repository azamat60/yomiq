import { useEffect, useState } from 'react';
import type { Exercise, ExerciseSet, WorkoutDay } from '@/db/types';
import {
  addExercise,
  deleteExercise,
  moveExercise,
  restoreWorkoutDay,
  updateExercise,
} from '@/db/repository';
import { formatDayLabel, toDateKey } from '@/shared/lib/date';
import { haptic } from '@/shared/lib/haptics';
import { formatDecimal, parseDecimal } from '@/shared/lib/number';
import { useT } from '@/shared/i18n';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { IconChevronDown, IconChevronUp, IconTrash } from '@/shared/ui/icons';
import { Sheet } from '@/shared/ui/Sheet';
import { useToast } from '@/shared/ui/Toast';
import { SETS_MAX, SETS_MIN } from './constants';
import { currentSet, formatLoad, formatVolume, weightStep } from './utils';

type Props = {
  day: WorkoutDay;
  /** Null adds a new exercise to the day. */
  exercise: Exercise | null;
  open: boolean;
  onClose: () => void;
};

/** Numbers stay strings while editing, otherwise clearing a field snaps it to 0. */
type Form = { name: string; sets: number; weight: string; reps: string; note: string };

const EMPTY_FORM: Form = { name: '', sets: 3, weight: '', reps: '', note: '' };

function toForm(exercise: Exercise | null): Form {
  const set = exercise && currentSet(exercise);
  if (!exercise || !set) return EMPTY_FORM;

  return {
    name: exercise.name,
    sets: set.sets,
    weight: set.weight === null ? '' : formatDecimal(set.weight, 2),
    reps: set.reps,
    note: set.note,
  };
}

function toSet(form: Form): ExerciseSet {
  return {
    date: toDateKey(),
    sets: form.sets,
    weight: parseDecimal(form.weight),
    reps: form.reps.trim(),
    note: form.note.trim(),
  };
}

export function ExerciseSheet({ day, exercise, open, onClose }: Props) {
  const t = useT();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const index = exercise ? day.exercises.findIndex((item) => item.id === exercise.id) : -1;

  const exerciseId = exercise?.id;

  // Keyed on the id: reordering rewrites the day, and that must not wipe unsaved edits.
  useEffect(() => {
    if (open) setForm(toForm(exercise));
  }, [open, exerciseId]);

  const patch = (change: Partial<Form>) => setForm((current) => ({ ...current, ...change }));

  const save = async () => {
    if (!form.name.trim()) return;

    if (exercise) await updateExercise(day.id, exercise.id, form.name, toSet(form));
    else await addExercise(day.id, form.name, toSet(form));

    haptic('success');
    onClose();
  };

  const remove = async () => {
    if (!exercise) return;

    const before = await deleteExercise(day.id, exercise.id);
    onClose();
    if (!before) return;

    haptic('warning');
    toast.show(t.workouts.exerciseDeleted(exercise.name), {
      label: t.common.undo,
      run: () => void restoreWorkoutDay(before),
    });
  };

  const deleteAction = exercise && (
    <button
      onClick={() => void remove()}
      aria-label={t.common.delete}
      className="grid size-10 place-items-center rounded-full text-faint active:text-danger"
    >
      <IconTrash size={19} />
    </button>
  );

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={exercise ? t.workouts.editExercise : t.workouts.newExercise}
      actions={deleteAction}
      tall={Boolean(exercise)}
      footer={
        <Button size="lg" block disabled={!form.name.trim()} onClick={() => void save()}>
          {exercise ? t.common.save : t.common.add}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Field
          label={t.workouts.name}
          placeholder={t.workouts.namePlaceholder}
          value={form.name}
          autoFocus={!exercise}
          onChange={(event) => patch({ name: event.target.value })}
        />

        <SetsStepper value={form.sets} onChange={(sets) => patch({ sets })} />
        <WeightStepper value={form.weight} onChange={(weight) => patch({ weight })} />

        <div className="grid grid-cols-2 gap-3">
          <Field
            label={t.workouts.reps}
            placeholder={t.workouts.repsPlaceholder}
            inputMode="text"
            value={form.reps}
            onChange={(event) => patch({ reps: event.target.value })}
          />
          <Field
            label={t.workouts.note}
            placeholder={t.workouts.notePlaceholder}
            value={form.note}
            onChange={(event) => patch({ note: event.target.value })}
          />
        </div>

        {exercise && index >= 0 && (
          <MoveButtons dayId={day.id} exerciseId={exercise.id} index={index} count={day.exercises.length} />
        )}

        {exercise && exercise.log.length > 0 && <ProgressLog log={exercise.log} />}
      </div>
    </Sheet>
  );
}

function SetsStepper({ value, onChange }: { value: number; onChange: (sets: number) => void }) {
  const t = useT();

  const nudge = (delta: number) => {
    haptic('tap');
    onChange(Math.min(SETS_MAX, Math.max(SETS_MIN, value + delta)));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="px-1 text-[13px] font-medium text-muted">{t.workouts.sets}</span>
      <div className="flex items-center gap-2">
        <StepButton label="−" aria={t.common.less} onClick={() => nudge(-1)} />
        <span className="tnum flex-1 rounded-2xl border border-line bg-surface py-2.5 text-center text-[20px] font-bold">
          {value}
        </span>
        <StepButton label="+" aria={t.common.more} onClick={() => nudge(1)} />
      </div>
    </div>
  );
}

function WeightStepper({ value, onChange }: { value: string; onChange: (weight: string) => void }) {
  const t = useT();
  const weight = parseDecimal(value) ?? 0;

  const nudge = (direction: 1 | -1) => {
    haptic('tap');
    const step = weightStep(direction > 0 ? weight : weight - 0.01);
    onChange(formatDecimal(Math.max(0, weight + direction * step), 2));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="px-1 text-[13px] font-medium text-muted">{t.workouts.weight}</span>
      <div className="flex items-center gap-2">
        <StepButton label="−" aria={t.common.less} onClick={() => nudge(-1)} />
        <label className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface px-3 py-2.5 focus-within:border-accent">
          <input
            type="text"
            inputMode="decimal"
            value={value}
            placeholder="—"
            aria-label={t.workouts.weight}
            onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ''))}
            onFocus={(event) => event.target.select()}
            className="tnum w-20 bg-transparent text-center text-[20px] font-bold outline-none placeholder:text-faint"
          />
          <span className="text-[15px] text-faint">{t.body.kg}</span>
        </label>
        <StepButton label="+" aria={t.common.more} onClick={() => nudge(1)} />
      </div>
    </div>
  );
}

function StepButton({ label, aria, onClick }: { label: string; aria: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={aria}
      className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-2 text-[24px] font-semibold text-text transition-transform active:scale-90 active:bg-surface-3"
    >
      {label}
    </button>
  );
}

type MoveProps = { dayId: string; exerciseId: string; index: number; count: number };

function MoveButtons({ dayId, exerciseId, index, count }: MoveProps) {
  const t = useT();

  return (
    <div className="flex gap-2">
      <Button
        variant="secondary"
        size="sm"
        className="flex-1"
        disabled={index === 0}
        onClick={() => void moveExercise(dayId, exerciseId, -1)}
      >
        <IconChevronUp size={18} />
        {t.workouts.moveUp}
      </Button>
      <Button
        variant="secondary"
        size="sm"
        className="flex-1"
        disabled={index === count - 1}
        onClick={() => void moveExercise(dayId, exerciseId, 1)}
      >
        <IconChevronDown size={18} />
        {t.workouts.moveDown}
      </Button>
    </div>
  );
}

function ProgressLog({ log }: { log: ExerciseSet[] }) {
  const t = useT();

  return (
    <section className="flex flex-col gap-2 pt-1">
      <h3 className="px-1 text-[13px] font-medium text-muted">{t.workouts.history}</h3>
      <ul className="overflow-hidden rounded-card border border-line bg-surface">
        {[...log].reverse().map((set) => (
          <li
            key={set.date}
            className="flex items-center gap-3 border-b border-line px-4 py-2.5 text-[14.5px] last:border-b-0"
          >
            <span className="flex-1 text-muted">{formatDayLabel(set.date)}</span>
            <span className="tnum">
              {formatVolume(set, t)}
              {set.note && <span className="text-faint"> · {set.note}</span>}
            </span>
            <span className="tnum w-16 text-right font-semibold">{formatLoad(set, t)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
