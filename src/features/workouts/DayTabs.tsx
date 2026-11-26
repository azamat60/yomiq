import type { WorkoutDay } from '@/db/types';
import { haptic } from '@/shared/lib/haptics';
import { useT } from '@/shared/i18n';
import { IconPlus } from '@/shared/ui/icons';
import { DAY_COLOR_VALUE } from './constants';
import { dayTint } from './utils';

type Props = {
  days: WorkoutDay[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onAdd: () => void;
};

export function DayTabs({ days, selectedId, onSelect, onAdd }: Props) {
  const t = useT();

  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
      {days.map((day, index) => {
        const active = day.id === selectedId;

        return (
          <button
            key={day.id}
            onClick={() => {
              haptic('select');
              onSelect(day.id);
            }}
            aria-pressed={active}
            style={{
              background: active ? dayTint(day.color, 22) : undefined,
              borderColor: active ? DAY_COLOR_VALUE[day.color] : undefined,
            }}
            className="flex shrink-0 flex-col items-start rounded-2xl border border-line bg-surface px-3.5 py-2 text-left transition-colors"
          >
            <span className="text-[11.5px] font-semibold uppercase" style={{ color: DAY_COLOR_VALUE[day.color] }}>
              {t.workouts.day(index + 1)}
            </span>
            <span className="max-w-[9rem] truncate text-[15px] font-semibold">{day.name}</span>
          </button>
        );
      })}

      <button
        onClick={onAdd}
        aria-label={t.workouts.addDay}
        className="grid w-12 shrink-0 place-items-center rounded-2xl border border-dashed border-line-strong text-muted active:bg-surface-2"
      >
        <IconPlus size={20} />
      </button>
    </div>
  );
}
