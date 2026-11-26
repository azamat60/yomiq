import type { Goal, WeightLog } from '@/db/types';
import { deleteWeight, restoreWeight } from '@/db/repository';
import { cn } from '@/shared/lib/cn';
import { formatDayLabel, formatFullDate } from '@/shared/lib/date';
import { haptic } from '@/shared/lib/haptics';
import { formatDecimal, formatSigned } from '@/shared/lib/number';
import { useT } from '@/shared/i18n';
import { IconTrash } from '@/shared/ui/icons';
import { useToast } from '@/shared/ui/Toast';
import { DELTA_CLASS } from './constants';
import { deltaTone } from './utils';

type Props = {
  logs: WeightLog[];
  goal: Goal | undefined;
  selected: string;
  onPick: (date: string) => void;
};

export function WeightHistory({ logs, goal, selected, onPick }: Props) {
  const t = useT();
  const toast = useToast();

  const remove = async (log: WeightLog) => {
    const removed = await deleteWeight(log.date);
    if (!removed) return;

    haptic('warning');
    toast.show(t.weight.deleted(formatDayLabel(log.date)), {
      label: t.common.undo,
      run: () => void restoreWeight(removed),
    });
  };

  if (!logs.length) {
    return <p className="py-8 text-center text-[14px] text-faint">{t.weight.empty}</p>;
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-[13px] font-medium text-muted">{t.weight.history}</h2>
      <ul className="overflow-hidden rounded-card border border-line bg-surface">
        {logs.map((log, index) => (
          <HistoryRow
            key={log.date}
            log={log}
            previous={logs[index + 1]}
            goal={goal}
            active={log.date === selected}
            onPick={() => onPick(log.date)}
            onRemove={() => void remove(log)}
          />
        ))}
      </ul>
    </section>
  );
}

type RowProps = {
  log: WeightLog;
  previous: WeightLog | undefined;
  goal: Goal | undefined;
  active: boolean;
  onPick: () => void;
  onRemove: () => void;
};

function HistoryRow({ log, previous, goal, active, onPick, onRemove }: RowProps) {
  const t = useT();
  const delta = previous ? log.kg - previous.kg : null;

  return (
    <li className={cn('flex items-center border-b border-line last:border-b-0', active && 'bg-accent-soft')}>
      <button
        onClick={() => {
          haptic('tap');
          onPick();
        }}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2 pl-4 text-left active:bg-surface-2"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15.5px] font-medium">{formatDayLabel(log.date)}</span>
          <span className="truncate text-[12.5px] text-faint">{formatFullDate(log.date)}</span>
        </span>

        {delta !== null && (
          <span className={cn('tnum text-[13px] font-medium', DELTA_CLASS[deltaTone(delta, goal)])}>
            {formatSigned(delta)}
          </span>
        )}

        <span className="tnum w-20 text-right text-[17px] font-semibold">
          {formatDecimal(log.kg, 2)}
          <span className="ml-1 text-[13px] font-normal text-faint">{t.body.kg}</span>
        </span>
      </button>

      <button
        onClick={onRemove}
        aria-label={t.weight.remove(formatDayLabel(log.date))}
        className="grid size-11 shrink-0 place-items-center text-faint active:text-danger"
      >
        <IconTrash size={17} />
      </button>
    </li>
  );
}
