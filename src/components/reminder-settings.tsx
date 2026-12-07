"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_SOLAR, type SolarSettings } from "@/lib/solar";

const Ctx = createContext<SolarSettings>(DEFAULT_SOLAR);

/** Foydalanuvchining joylashuvi va namoz sozlamalari (eslatma oynasida vaqtni oldindan ko'rsatish uchun). */
export function ReminderSettingsProvider({ value, children }: { value: SolarSettings; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useReminderSettings = () => useContext(Ctx);
