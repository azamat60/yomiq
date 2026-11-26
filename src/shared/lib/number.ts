import { getT } from '@/shared/i18n';

/** Phone keypads in ru locales type a comma for the decimal point. */
export function parseDecimal(value: string): number | null {
  const parsed = Number(value.trim().replace(',', '.'));
  if (!value.trim() || !Number.isFinite(parsed)) return null;

  return parsed;
}

/** No grouping, so the result can be fed back into parseDecimal. */
export function formatDecimal(value: number, digits = 1): string {
  return value.toLocaleString(getT().intl, { maximumFractionDigits: digits, useGrouping: false });
}

export function formatSigned(value: number, digits = 1): string {
  const abs = formatDecimal(Math.abs(value), digits);
  if (Math.abs(value) < 10 ** -digits / 2) return abs;

  return value > 0 ? `+${abs}` : `−${abs}`;
}
