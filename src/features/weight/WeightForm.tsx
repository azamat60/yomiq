import { useEffect, useState } from 'react';
import type { WeightLog } from '@/db/types';
import { saveWeight } from '@/db/repository';
import { haptic } from '@/shared/lib/haptics';
import { formatDecimal, parseDecimal } from '@/shared/lib/number';
import { useT } from '@/shared/i18n';
import { Button } from '@/shared/ui/Button';
import { useToast } from '@/shared/ui/Toast';
import { DayPicker } from './DayPicker';
import { WEIGHT_MAX_KG, WEIGHT_MIN_KG } from './constants';

type Props = {
  date: string;
  onDateChange: (date: string) => void;
  logs: WeightLog[];
};

export function WeightForm({ date, onDateChange, logs }: Props) {
  const t = useT();
  const toast = useToast();
  const existing = logs.find((log) => log.date === date);
  const latest = logs.at(0);
  const [value, setValue] = useState('');

  // Picking a day that already has a weigh-in loads it, so saving edits it in place.
  const existingKg = existing?.kg;

  useEffect(() => {
    setValue(existingKg === undefined ? '' : formatDecimal(existingKg, 2));
  }, [date, existingKg]);

  const placeholder = latest ? formatDecimal(latest.kg, 2) : '0';
  const kg = parseDecimal(value);
  const valid = kg !== null && kg >= WEIGHT_MIN_KG && kg <= WEIGHT_MAX_KG;

  const save = async () => {
    if (!valid) return;

    await saveWeight(date, Math.round(kg * 100) / 100);

    haptic('success');
    toast.show(t.weight.saved);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
      <DayPicker value={date} onChange={onDateChange} />

      <label className="flex items-baseline justify-center gap-2 rounded-2xl bg-surface-2 px-4 py-3 focus-within:ring-2 focus-within:ring-accent">
        <input
          type="text"
          inputMode="decimal"
          enterKeyHint="done"
          value={value}
          placeholder={placeholder}
          aria-label={t.weight.value}
          onChange={(event) => setValue(event.target.value.replace(/[^\d.,]/g, ''))}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void save();
          }}
          style={{ width: `${Math.max(2, (value || placeholder).length) + 0.4}ch` }}
          className="tnum bg-transparent text-center text-[40px] leading-none font-bold tracking-tight outline-none placeholder:text-faint/60"
        />
        <span className="text-[18px] font-medium text-faint">{t.body.kg}</span>
      </label>

      <Button size="lg" block disabled={!valid} onClick={() => void save()}>
        {existing ? t.weight.update : t.weight.add}
      </Button>
    </section>
  );
}
