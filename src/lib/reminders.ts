import { ANCHOR_IDS, solarTimes, type RemindAnchor, type SolarSettings } from "@/lib/solar";

export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_LEAD = 720;
export const MAX_OFFSET = 180;

export type RemindFields = {
  remindTime: string | null;
  remindLead: number;
  remindAnchor: RemindAnchor | null;
  remindOffset: number;
};

/** Formdan kelgan eslatma qiymatlarini tekshiradi. Anchor bo'lsa, aniq vaqt ishlatilmaydi. */
export function cleanRemind(time: unknown, lead: unknown, anchor?: unknown, offset?: unknown): RemindFields {
  const remindAnchor = typeof anchor === "string" && ANCHOR_IDS.includes(anchor) ? (anchor as RemindAnchor) : null;
  const remindTime = !remindAnchor && typeof time === "string" && TIME_RE.test(time) ? time : null;
  const n = typeof lead === "number" && Number.isFinite(lead) ? Math.round(lead) : 0;
  const o = typeof offset === "number" && Number.isFinite(offset) ? Math.round(offset) : 0;
  return {
    remindTime,
    remindLead: Math.min(Math.max(n, 0), MAX_LEAD),
    remindAnchor,
    remindOffset: remindAnchor ? Math.min(Math.max(o, -MAX_OFFSET), MAX_OFFSET) : 0,
  };
}

export const hasReminder = (r: { remindTime: string | null; remindAnchor: string | null }) =>
  r.remindTime !== null || r.remindAnchor !== null;

export function formatLead(lead: number): string {
  if (lead <= 0) return "";
  const h = Math.floor(lead / 60);
  const m = lead % 60;
  return [h ? `${h} ч` : "", m ? `${m} мин` : ""].filter(Boolean).join(" ");
}

export function formatMinutes(total: number): string {
  const t = ((Math.round(total) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export function validTimezone(tz: unknown): string | null {
  if (typeof tz !== "string" || !tz) return null;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return null;
  }
}

/** Berilgan vaqt zonasidagi "devor soati": sana (YYYY-MM-DD) va kun boshidan daqiqalar. */
export function wallClock(tz: string, now: Date): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export const dayNumber = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
};

export const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

/**
 * Voqea vaqti, `eventDate` kuni yarim tundan boshlab daqiqalarda.
 * Aniq vaqt bo'lsa — o'sha; anchor bo'lsa — shu kun uchun hisoblangan namoz/quyosh vaqti + siljish.
 * Vaqt har kuni qayta hisoblanadi, shuning uchun kun uzayib-qisqarganda o'zi ko'chadi.
 */
export function eventMinutes(
  r: { remindTime: string | null; remindAnchor: string | null; remindOffset: number },
  eventDate: string,
  solar: SolarSettings,
): number | null {
  if (r.remindAnchor && ANCHOR_IDS.includes(r.remindAnchor)) {
    const instant = solarTimes(eventDate, solar)[r.remindAnchor as RemindAnchor];
    if (!instant || Number.isNaN(instant.getTime())) return null;
    const wall = wallClock(solar.timezone, instant);
    return wall.minutes + (dayNumber(wall.date) - dayNumber(eventDate)) * 1440 + r.remindOffset;
  }
  if (r.remindTime && TIME_RE.test(r.remindTime)) {
    const [hh, mm] = r.remindTime.split(":").map(Number);
    return hh * 60 + mm;
  }
  return null;
}

/** Voqeadan `lead` daqiqa oldingi vaqt hozir yetib keldimi (oyna ichida)? */
export function isDueAt(
  eventDate: string,
  minutes: number,
  lead: number,
  wall: { date: string; minutes: number },
  windowMin: number,
): boolean {
  const trigger = dayNumber(eventDate) * 1440 + minutes - lead;
  const nowEpoch = dayNumber(wall.date) * 1440 + wall.minutes;
  return trigger <= nowEpoch && nowEpoch - trigger < windowMin;
}

/** Eski nomi (aniq "HH:mm" uchun) */
export function isDue(eventDate: string, time: string, lead: number, wall: { date: string; minutes: number }, windowMin: number) {
  const [hh, mm] = time.split(":").map(Number);
  return isDueAt(eventDate, hh * 60 + mm, lead, wall, windowMin);
}
