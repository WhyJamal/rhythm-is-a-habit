import { fromISO, toISO } from "@/lib/dates";

const MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

export const todayISO = () => toISO(new Date());

export const addDaysISO = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISO(d);
};

/** "Сегодня" / "Завтра" / "Вчера" / "12 дек" (+ год, если не текущий) */
export function formatDue(iso: string): string {
  if (iso === todayISO()) return "Сегодня";
  if (iso === addDaysISO(1)) return "Завтра";
  if (iso === addDaysISO(-1)) return "Вчера";
  const d = fromISO(iso);
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return d.getFullYear() === new Date().getFullYear() ? base : `${base} ${d.getFullYear()}`;
}

export const isOverdue = (iso: string) => iso < todayISO();
