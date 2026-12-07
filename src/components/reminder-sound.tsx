"use client";

import { useEffect } from "react";
import { getSoundId, getVolume, playSound, unlockAudio } from "@/lib/sounds";

/** Ilova ochiq paytda push kelsa, tanlangan melodiyani chaladi (xizmat ishchisidan xabar oladi). */
export default function ReminderSound() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== "reminder") return;
      const kind = e.data.kind === "task" ? "task" : "habit";
      playSound(getSoundId(kind), getVolume());
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    // Brauzer ovozga faqat foydalanuvchi harakatidan keyin ruxsat beradi
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, []);
  return null;
}
