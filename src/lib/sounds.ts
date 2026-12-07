/** Tayyor bildirishnoma ovozlari — Web Audio'da hosil qilinadi (fayl kerak emas). */
export const SOUNDS = [
  { id: "bell", label: "Колокольчик" },
  { id: "chime", label: "Перезвон" },
  { id: "harp", label: "Арфа" },
  { id: "drop", label: "Капля" },
  { id: "beep", label: "Сигнал" },
  { id: "soft", label: "Мягкий" },
  { id: "none", label: "Без звука" },
] as const;
export type SoundId = (typeof SOUNDS)[number]["id"];
export type SoundKind = "habit" | "task";

const DEFAULTS: Record<SoundKind, SoundId> = { habit: "bell", task: "chime" };

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx ??= new Ctor();
  return ctx;
}

/** Brauzer ovoz ruxsati uchun birinchi bosishda chaqiriladi. */
export function unlockAudio() {
  const c = audio();
  if (c && c.state === "suspended") c.resume().catch(() => {});
}

function note(c: AudioContext, freq: number, start: number, dur: number, vol: number, type: OscillatorType = "sine") {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export function playSound(id: SoundId, volume = 0.8) {
  if (id === "none") return;
  const c = audio();
  if (!c) return;
  if (c.state === "suspended") c.resume().catch(() => {});
  const t = c.currentTime + 0.02;
  const v = Math.min(Math.max(volume, 0), 1);

  switch (id) {
    case "bell":
      note(c, 880, t, 1.4, 0.34 * v);
      note(c, 2112, t, 0.9, 0.16 * v);
      note(c, 2640, t, 0.6, 0.08 * v);
      break;
    case "chime":
      [784, 988, 1175].forEach((f, i) => note(c, f, t + i * 0.18, 0.9, 0.3 * v));
      break;
    case "harp":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(c, f, t + i * 0.12, 0.7, 0.28 * v, "triangle"));
      break;
    case "drop": {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.frequency.setValueAtTime(1100, t);
      osc.frequency.exponentialRampToValueAtTime(380, t + 0.2);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.4 * v, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.3);
      break;
    }
    case "beep":
      [0, 0.22, 0.5, 0.72].forEach((d) => note(c, 880, t + d, 0.13, 0.13 * v, "square"));
      break;
    case "soft": {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.linearRampToValueAtTime(660, t + 0.6);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.3 * v, t + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 1.5);
      break;
    }
  }
}

/* ---- Tanlov shu qurilmada (localStorage) saqlanadi ---- */

export function getSoundId(kind: SoundKind): SoundId {
  try {
    const v = localStorage.getItem(`snd:${kind}`);
    if (SOUNDS.some((s) => s.id === v)) return v as SoundId;
  } catch {
    /* localStorage mavjud emas */
  }
  return DEFAULTS[kind];
}

export function setSoundId(kind: SoundKind, id: SoundId) {
  try {
    localStorage.setItem(`snd:${kind}`, id);
  } catch {
    /* ignore */
  }
}

export function getVolume(): number {
  try {
    const v = Number(localStorage.getItem("snd:volume"));
    if (localStorage.getItem("snd:volume") !== null && v >= 0 && v <= 1) return v;
  } catch {
    /* ignore */
  }
  return 0.8;
}

export function setVolume(v: number) {
  try {
    localStorage.setItem("snd:volume", String(v));
  } catch {
    /* ignore */
  }
}
