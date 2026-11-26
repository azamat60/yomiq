import { useId, useState, type PointerEvent } from 'react';
import type { WeightLog } from '@/db/types';
import { fromDateKey } from '@/shared/lib/date';
import { formatDecimal } from '@/shared/lib/number';
import { getT } from '@/shared/i18n';

const WIDTH = 340;
const HEIGHT = 200;
const PAD = { top: 14, right: 12, bottom: 24, left: 38 };
const TICKS = 4;
const MAX_DOTS = 45;

type Point = { x: number; y: number; log: WeightLog };

type Scale = { points: Point[]; ticks: { y: number; value: number }[] };

/** X follows real time, not the index, so a two-week gap reads as a gap. */
function buildScale(logs: WeightLog[]): Scale {
  const times = logs.map((log) => fromDateKey(log.date).getTime());
  const values = logs.map((log) => log.kg);

  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  const spread = Math.max(...values) - Math.min(...values);
  const pad = Math.max(0.5, spread * 0.15);
  const low = Math.min(...values) - pad;
  const high = Math.max(...values) + pad;

  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const toX = (time: number) => PAD.left + (t1 === t0 ? innerW / 2 : ((time - t0) / (t1 - t0)) * innerW);
  const toY = (value: number) => PAD.top + (1 - (value - low) / (high - low)) * innerH;

  const points = logs.map((log, index) => ({ x: toX(times[index]), y: toY(log.kg), log }));
  const ticks = Array.from({ length: TICKS }, (_, index) => {
    const value = low + ((high - low) * index) / (TICKS - 1);
    return { y: toY(value), value };
  });

  return { points, ticks };
}

function shortDate(key: string): string {
  return fromDateKey(key).toLocaleDateString(getT().intl, { day: 'numeric', month: 'short' });
}

/** Expects logs oldest first. */
export function LineChart({ logs }: { logs: WeightLog[] }) {
  const gradientId = useId();
  const [picked, setPicked] = useState<number | null>(null);
  const { points, ticks } = buildScale(logs);
  // Deleting a weigh-in can leave the picked index past the end.
  const active = (picked === null ? undefined : points[picked]) ?? points[points.length - 1];

  const line = points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join(' ');
  const baseline = HEIGHT - PAD.bottom;
  const area = `${line} L${points.at(-1)?.x},${baseline} L${points[0]?.x},${baseline} Z`;

  const track = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * WIDTH;
    const nearest = points.reduce((best, point, index) =>
      Math.abs(point.x - x) < Math.abs(points[best].x - x) ? index : best, 0);

    setPicked(nearest);
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between px-1">
        <span className="tnum text-[22px] font-bold">
          {formatDecimal(active.log.kg, 2)}
          <span className="ml-1 text-[14px] font-medium text-faint">{getT().body.kg}</span>
        </span>
        <span className="text-[13px] text-faint">{shortDate(active.log.date)}</span>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full touch-pan-y select-none"
        onPointerDown={track}
        onPointerMove={(event) => {
          if (event.buttons || event.pointerType !== 'mouse') track(event);
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => (
          <g key={tick.value}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={tick.y} y2={tick.y} stroke="var(--border)" />
            <text x={PAD.left - 6} y={tick.y + 3.5} textAnchor="end" fontSize="10" fill="var(--text-faint)">
              {formatDecimal(tick.value)}
            </text>
          </g>
        ))}

        {points.length > 1 && <path d={area} fill={`url(#${gradientId})`} />}
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />

        {points.length <= MAX_DOTS &&
          points.map((point) => <circle key={point.log.date} cx={point.x} cy={point.y} r="2.6" fill="var(--accent)" />)}

        <line x1={active.x} x2={active.x} y1={PAD.top} y2={baseline} stroke="var(--border-strong)" strokeDasharray="3 3" />
        <circle cx={active.x} cy={active.y} r="5.5" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="2.5" />

        <AxisLabels first={logs[0]} last={logs.at(-1)} />
      </svg>
    </div>
  );
}

function AxisLabels({ first, last }: { first: WeightLog | undefined; last: WeightLog | undefined }) {
  const y = HEIGHT - 6;
  if (!first || !last) return null;

  return (
    <g fontSize="10" fill="var(--text-faint)">
      <text x={PAD.left} y={y}>
        {shortDate(first.date)}
      </text>
      {last.date !== first.date && (
        <text x={WIDTH - PAD.right} y={y} textAnchor="end">
          {shortDate(last.date)}
        </text>
      )}
    </g>
  );
}
