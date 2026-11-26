import { useState } from 'react';
import type { Goal, WeightLog } from '@/db/types';
import { cn } from '@/shared/lib/cn';
import { formatDecimal, formatSigned } from '@/shared/lib/number';
import { useT } from '@/shared/i18n';
import { SegmentedControl } from '@/shared/ui/Field';
import { DELTA_CLASS, WEIGHT_RANGE, type WeightRange } from './constants';
import { LineChart } from './LineChart';
import { deltaTone, logsInRange, weightStats } from './utils';

const RANGES = Object.keys(WEIGHT_RANGE) as WeightRange[];

export function WeightChart({ logs, goal }: { logs: WeightLog[]; goal: Goal | undefined }) {
  const t = useT();
  const [range, setRange] = useState<WeightRange>(WEIGHT_RANGE.quarter);
  const points = logsInRange(logs, range);
  const stats = weightStats(points);

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        value={range}
        onChange={setRange}
        options={RANGES.map((value) => ({ value, label: t.weight.range[value] }))}
      />

      <section className="rounded-card border border-line bg-surface p-3">
        {points.length >= 2 ? (
          <LineChart key={range} logs={points} />
        ) : (
          <p className="px-4 py-12 text-center text-[14px] text-faint">{t.weight.notEnough}</p>
        )}
      </section>

      {stats && (
        <div className="grid grid-cols-2 gap-2">
          <Stat label={t.weight.start} value={formatDecimal(stats.start, 2)} />
          <Stat label={t.weight.current} value={formatDecimal(stats.current, 2)} />
          <Stat
            label={t.weight.change}
            value={formatSigned(stats.change)}
            className={DELTA_CLASS[deltaTone(stats.change, goal)]}
          />
          <Stat label={`${t.weight.lowest} / ${t.weight.highest}`} value={`${formatDecimal(stats.lowest)} – ${formatDecimal(stats.highest)}`} />
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, className }: { label: string; value: string; className?: string }) {
  const t = useT();

  return (
    <div className="flex flex-col gap-0.5 rounded-tile border border-line bg-surface px-3.5 py-3">
      <span className="text-[12.5px] text-faint">{label}</span>
      <span className={cn('tnum text-[19px] font-semibold', className)}>
        {value}
        <span className="ml-1 text-[13px] font-normal text-faint">{t.body.kg}</span>
      </span>
    </div>
  );
}
