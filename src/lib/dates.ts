export const pad = (n: number) => String(n).padStart(2, "0");

export const isoOf = (year: number, month0: number, day: number) =>
  `${year}-${pad(month0 + 1)}-${pad(day)}`;

export const toISO = (d: Date) => isoOf(d.getFullYear(), d.getMonth(), d.getDate());

export const fromISO = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const monthRange = (year: number, month0: number) => ({
  start: isoOf(year, month0, 1),
  end: isoOf(year, month0, 31),
});

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
