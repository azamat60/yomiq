import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { listWeights } from '@/db/repository';
import { useProfile } from '@/db/useProfile';
import { toDateKey } from '@/shared/lib/date';
import { useT } from '@/shared/i18n';
import { SegmentedControl } from '@/shared/ui/Field';
import { WEIGHT_VIEW, type WeightView } from './constants';
import { WeightChart } from './WeightChart';
import { WeightForm } from './WeightForm';
import { WeightHistory } from './WeightHistory';

export function WeightPage() {
  const t = useT();
  const profile = useProfile();
  const logs = useLiveQuery(listWeights, [], undefined);
  const [view, setView] = useState<WeightView>(WEIGHT_VIEW.log);
  const [date, setDate] = useState(toDateKey);
  const goal = profile?.goal;

  const pickFromHistory = (key: string) => {
    setDate(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl">
        <h1 className="mb-3 text-[24px] font-bold tracking-tight">{t.weight.title}</h1>
        <SegmentedControl
          value={view}
          onChange={setView}
          options={[
            { value: WEIGHT_VIEW.log, label: t.weight.log },
            { value: WEIGHT_VIEW.chart, label: t.weight.chart },
          ]}
        />
      </header>

      {logs && (
        <div className="flex flex-col gap-6 px-4 py-5">
          {view === WEIGHT_VIEW.log ? (
            <>
              <WeightForm date={date} onDateChange={setDate} logs={logs} />
              <WeightHistory logs={logs} goal={goal} selected={date} onPick={pickFromHistory} />
            </>
          ) : (
            <WeightChart logs={logs} goal={goal} />
          )}
        </div>
      )}
    </div>
  );
}
