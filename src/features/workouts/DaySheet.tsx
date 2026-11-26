import { useEffect, useState } from 'react';
import type { WorkoutDay } from '@/db/types';
import { addWorkoutDay, deleteWorkoutDay, renameWorkoutDay, restoreWorkoutDay } from '@/db/repository';
import { haptic } from '@/shared/lib/haptics';
import { useT } from '@/shared/i18n';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { Sheet } from '@/shared/ui/Sheet';
import { useToast } from '@/shared/ui/Toast';

type Props = {
  open: boolean;
  /** Null adds a new day. */
  day: WorkoutDay | null;
  onClose: () => void;
  onCreated: (id: string) => void;
};

export function DaySheet({ open, day, onClose, onCreated }: Props) {
  const t = useT();
  const toast = useToast();
  const [name, setName] = useState('');

  useEffect(() => {
    if (open) setName(day?.name ?? '');
  }, [open, day]);

  const save = async () => {
    if (!name.trim()) return;

    if (day) await renameWorkoutDay(day.id, name);
    else onCreated(await addWorkoutDay(name));

    haptic('success');
    onClose();
  };

  const remove = async () => {
    if (!day) return;

    const removed = await deleteWorkoutDay(day.id);
    onClose();
    if (!removed) return;

    haptic('warning');
    toast.show(t.workouts.dayDeleted(removed.name), {
      label: t.common.undo,
      run: () => void restoreWorkoutDay(removed),
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title={day ? t.workouts.editDay : t.workouts.newDay}>
      <div className="flex flex-col gap-4">
        <Field
          label={t.workouts.dayName}
          placeholder={t.workouts.dayNamePlaceholder}
          value={name}
          autoFocus={!day}
          enterKeyHint="done"
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void save();
          }}
        />

        <Button size="lg" block disabled={!name.trim()} onClick={() => void save()}>
          {day ? t.common.save : t.common.add}
        </Button>

        {day && (
          <Button variant="danger" block onClick={() => void remove()}>
            {t.workouts.deleteDay}
          </Button>
        )}
      </div>
    </Sheet>
  );
}
