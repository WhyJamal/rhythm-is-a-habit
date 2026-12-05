/** Qayta ishlatiladigan Tailwind klass to'plamlari (oddiy CSS emas). */

export const cx = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(" ");

/** iOS "Liquid Glass" yuzasi (yorug' va qorong'i rejim) */
export const glass =
  "bg-linear-to-br from-white/75 via-white/55 to-white/40 backdrop-blur-3xl backdrop-saturate-[1.9] border border-white/70 " +
  "shadow-[0_14px_44px_-14px_rgba(30,50,110,0.25),inset_1px_1px_0_rgba(255,255,255,0.95),inset_-1px_-1px_0_rgba(255,255,255,0.35),inset_0_0_30px_rgba(255,255,255,0.3)] " +
  "dark:from-white/[0.15] dark:via-white/[0.07] dark:to-white/[0.04] dark:border-white/[0.14] dark:backdrop-brightness-[0.78] " +
  "dark:shadow-[0_18px_50px_-14px_rgba(0,0,0,0.75),inset_1px_1px_0_rgba(255,255,255,0.3),inset_-1px_-1px_0_rgba(255,255,255,0.06),inset_0_0_34px_rgba(255,255,255,0.05)]";

/** Modal, menyu va kirish kartasi uchun zichroq shisha */
export const glassStrong =
  "bg-linear-to-br from-white/95 via-white/92 to-white/88 backdrop-blur-3xl backdrop-saturate-[1.9] border border-white/80 " +
  "shadow-[0_30px_90px_-20px_rgba(20,40,100,0.4),inset_1px_1px_0_rgba(255,255,255,1),inset_-1px_-1px_0_rgba(255,255,255,0.4)] " +
  "dark:from-[#34354a]/[0.97] dark:via-[#262738]/[0.97] dark:to-[#1b1c2a]/[0.97] dark:border-white/[0.16] " +
  "dark:shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85),inset_1px_1px_0_rgba(255,255,255,0.28),inset_-1px_-1px_0_rgba(255,255,255,0.06)]";

/** Tugmalar uchun umumiy: kursor, fokus halqasi, bosilganda kichrayish */
export const tap =
  "cursor-pointer transition duration-200 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-ios-blue disabled:cursor-default disabled:opacity-40";

export const btnPrimary =
  `${tap} inline-flex items-center justify-center gap-1.5 rounded-full bg-ios-blue px-4 py-2.5 text-[13px] ` +
  "font-semibold text-white shadow-[0_6px_16px_-6px_rgba(0,122,255,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] " +
  "hover:bg-[#1a8bff] hover:-translate-y-px active:scale-95 active:translate-y-0";

export const btnSecondary =
  `${tap} inline-flex items-center justify-center gap-1.5 rounded-full bg-fill px-4 py-2.5 text-[13px] ` +
  "font-semibold text-ios-blue hover:bg-g3 active:scale-95";

export const field =
  "block w-full rounded-[18px] border border-edge-2 bg-g1 px-4 py-3 text-[15px] text-ink " +
  "placeholder:text-label-3 shadow-[inset_0_1px_3px_rgba(0,0,0,0.08)] outline-none transition " +
  "focus:border-ios-blue/60 focus:bg-g3 focus:ring-4 focus:ring-ios-blue/15";

export const appBackground =
  "bg-[radial-gradient(ellipse_at_2%_8%,rgba(52,199,89,0.2),transparent_40%),radial-gradient(ellipse_at_90%_15%,rgba(0,122,255,0.2),transparent_40%),linear-gradient(125deg,#f2f6f4_0%,#f4f6fa_55%,#eef3fb_100%)] " +
  "dark:bg-[radial-gradient(ellipse_at_2%_8%,rgba(48,209,88,0.14),transparent_40%),radial-gradient(ellipse_at_90%_15%,rgba(10,132,255,0.18),transparent_40%),linear-gradient(125deg,#07070d_0%,#0c0c18_55%,#090f1d_100%)]";

/** Odat ranglari. Tailwind klasslari to'liq yozilgan bo'lishi shart (dinamik yig'ilmaydi). */
export const habitPalette = {
  green: {
    icon: "bg-linear-to-br from-[#5fe07f] to-ios-green",
    checked:
      "border-ios-green bg-ios-green text-white shadow-[0_3px_8px_-2px_rgba(52,199,89,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]",
    idle: "text-ios-green hover:border-ios-green",
    text: "text-ios-greentext",
    bar: "bg-ios-green",
    swatch: "bg-ios-green outline-ios-green",
    name: "Зелёный",
  },
  blue: {
    icon: "bg-linear-to-br from-[#4fa8ff] to-ios-blue",
    checked:
      "border-ios-blue bg-ios-blue text-white shadow-[0_3px_8px_-2px_rgba(0,122,255,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]",
    idle: "text-ios-blue hover:border-ios-blue",
    text: "text-ios-blue",
    bar: "bg-ios-blue",
    swatch: "bg-ios-blue outline-ios-blue",
    name: "Синий",
  },
  red: {
    icon: "bg-linear-to-br from-[#ff6b61] to-ios-red",
    checked:
      "border-ios-red bg-ios-red text-white shadow-[0_3px_8px_-2px_rgba(255,59,48,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]",
    idle: "text-ios-red hover:border-ios-red",
    text: "text-ios-red",
    bar: "bg-ios-red",
    swatch: "bg-ios-red outline-ios-red",
    name: "Красный",
  },
  yellow: {
    icon: "bg-linear-to-br from-[#ffdf5e] to-ios-yellow",
    checked:
      "border-ios-yellow bg-ios-yellow text-white shadow-[0_3px_8px_-2px_rgba(255,204,0,0.6),inset_0_1px_0_rgba(255,255,255,0.45)]",
    idle: "text-ios-yellow hover:border-ios-yellow",
    text: "text-ios-yellowtext",
    bar: "bg-ios-yellow",
    swatch: "bg-ios-yellow outline-ios-yellow",
    name: "Жёлтый",
  },
} as const;
