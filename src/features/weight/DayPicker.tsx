import { formatDayLabel, isToday, shiftDateKey, toDateKey } from '@/shared/lib/date';
import { cn } from '@/shared/lib/cn';
import { haptic } from '@/shared/lib/haptics';
import { useT } from '@/shared/i18n';
import { IconCalendar } from '@/shared/ui/icons';

export function DayPicker({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const t = useT();
  const today = toDateKey();
  const yesterday = shiftDateKey(today, -1);
  const isOther = value !== today && value !== yesterday;

  const pick = (date: string) => {
    haptic('select');
    onChange(date);
  };

  return (
    <div className="flex gap-1.5">
      <Chip active={isToday(value)} onClick={() => pick(today)}>
        {t.date.today}
      </Chip>
      <Chip active={value === yesterday} onClick={() => pick(yesterday)}>
        {t.date.yesterday}
      </Chip>

      {/* The native picker sits invisibly on top of the chip: iOS only opens it
          on a direct tap, never on a programmatic click. */}
      <label
        className={cn(
          'relative flex min-w-0 flex-[1.3] items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[14px] font-semibold whitespace-nowrap transition-colors',
          isOther ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted active:bg-surface-3',
        )}
      >
        <IconCalendar size={16} className="shrink-0" />
        <span className="truncate">{isOther ? formatDayLabel(value) : t.date.otherDay}</span>
        <input
          type="date"
          max={today}
          value={value}
          aria-label={t.date.otherDay}
          onChange={(event) => {
            if (event.target.value && event.target.value <= today) pick(event.target.value);
          }}
          className="absolute inset-0 opacity-0"
        />
      </label>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex-1 rounded-full py-2 text-[14px] font-semibold whitespace-nowrap transition-colors',
        active ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted active:bg-surface-3',
      )}
    >
      {children}
    </button>
  );
}
