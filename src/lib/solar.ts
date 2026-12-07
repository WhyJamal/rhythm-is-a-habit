import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from "adhan";

export const ANCHORS = [
  { id: "fajr", label: "Фаджр (Бомдод)", short: "Фаджр", group: "prayer" },
  { id: "dhuhr", label: "Зухр (Пешин)", short: "Зухр", group: "prayer" },
  { id: "asr", label: "Аср", short: "Аср", group: "prayer" },
  { id: "maghrib", label: "Магриб (Шом)", short: "Магриб", group: "prayer" },
  { id: "isha", label: "Иша (Хуфтон)", short: "Иша", group: "prayer" },
  { id: "sunrise", label: "Восход солнца", short: "Восход", group: "sun" },
  { id: "sunset", label: "Закат солнца", short: "Закат", group: "sun" },
] as const;

export type RemindAnchor = (typeof ANCHORS)[number]["id"];
export const ANCHOR_IDS = ANCHORS.map((a) => a.id) as readonly string[];
export const anchorLabel = (id: string | null) => ANCHORS.find((a) => a.id === id)?.short ?? "";

export const METHODS = {
  karachi: { label: "Карачи (18° / 18°)", params: () => CalculationMethod.Karachi() },
  mwl: { label: "Всемирная мусульманская лига (18° / 17°)", params: () => CalculationMethod.MuslimWorldLeague() },
  egyptian: { label: "Египет (19.5° / 17.5°)", params: () => CalculationMethod.Egyptian() },
  umm_al_qura: { label: "Умм аль-Кура (Мекка)", params: () => CalculationMethod.UmmAlQura() },
  turkey: { label: "Диянет (Турция)", params: () => CalculationMethod.Turkey() },
} as const;
export type MethodId = keyof typeof METHODS;
export const METHOD_IDS = Object.keys(METHODS) as MethodId[];

/** Daqiqalik tuzatish qo'llab-quvvatlanadigan vaqtlar (adhan sozlamalari) */
export const ADJUSTABLE = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const;
export type Adjustments = Partial<Record<(typeof ADJUSTABLE)[number], number>>;

export type SolarSettings = {
  lat: number;
  lon: number;
  method: MethodId;
  madhab: "hanafi" | "shafi";
  timezone: string;
  adjust: Adjustments;
};

/** Toshkent — joylashuv tanlanmaguncha standart */
export const DEFAULT_SOLAR: SolarSettings = {
  lat: 41.2995,
  lon: 69.2401,
  method: "karachi",
  madhab: "hanafi",
  timezone: "Asia/Tashkent",
  adjust: {},
};

export const toMethod = (v: unknown): MethodId => ((METHOD_IDS as readonly unknown[]).includes(v) ? (v as MethodId) : "karachi");
export const toMadhab = (v: unknown): "hanafi" | "shafi" => (v === "shafi" ? "shafi" : "hanafi");

export function parseAdjust(raw: unknown): Adjustments {
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  const out: Adjustments = {};
  if (obj && typeof obj === "object") {
    for (const key of ADJUSTABLE) {
      const v = (obj as Record<string, unknown>)[key];
      if (typeof v === "number" && Number.isFinite(v) && v !== 0) out[key] = Math.min(Math.max(Math.round(v), -60), 60);
    }
  }
  return out;
}

/** Berilgan sana ("YYYY-MM-DD") uchun namoz/quyosh vaqtlari. */
export function solarTimes(dateISO: string, s: SolarSettings): Record<RemindAnchor, Date> {
  const [y, m, d] = dateISO.split("-").map(Number);
  const params = METHODS[s.method].params();
  params.madhab = s.madhab === "shafi" ? Madhab.Shafi : Madhab.Hanafi;
  params.adjustments = { ...params.adjustments, ...s.adjust };
  // Mahalliy komponentlar (y, m, d) server vaqt zonasidan qat'i nazar to'g'ri bo'lishi uchun
  const t = new PrayerTimes(new Coordinates(s.lat, s.lon), new Date(y, m - 1, d), params);
  return {
    fajr: t.fajr,
    dhuhr: t.dhuhr,
    asr: t.asr,
    maghrib: t.maghrib,
    isha: t.isha,
    sunrise: t.sunrise,
    sunset: t.sunset,
  };
}
