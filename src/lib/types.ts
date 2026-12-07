export type IconName =
  | "plus"
  | "chevron"
  | "grid"
  | "list"
  | "check"
  | "close"
  | "sun"
  | "water"
  | "book"
  | "move"
  | "moon"
  | "leaf"
  | "spark"
  | "trend"
  | "calendar"
  | "trash"
  | "edit"
  | "chart"
  | "user"
  | "logout"
  | "bell";

import type { RemindAnchor } from "@/lib/solar";

export const HABIT_COLORS = ["green", "blue", "red", "yellow"] as const;
export type HabitColor = (typeof HABIT_COLORS)[number];

export const toHabitColor = (v: unknown): HabitColor =>
  (HABIT_COLORS as readonly unknown[]).includes(v) ? (v as HabitColor) : "green";

export type HabitDTO = {
  id: string;
  title: string;
  goal: string;
  icon: IconName;
  color: HabitColor;
  /** Eslatma vaqti "HH:mm" (null = eslatma yo'q) */
  remindTime: string | null;
  /** Necha daqiqa oldin ogohlantirish */
  remindLead: number;
  /** O'zgaruvchan vaqt (namoz/quyosh); bo'lsa remindTime ishlatilmaydi */
  remindAnchor: RemindAnchor | null;
  /** Anchor'dan siljish (daqiqa, manfiy bo'lishi mumkin) */
  remindOffset: number;
};

export type HabitValues = {
  title: string;
  goal: string;
  icon: IconName;
  color: HabitColor;
  remindTime: string | null;
  remindLead: number;
  remindAnchor: RemindAnchor | null;
  remindOffset: number;
};

export type TaskDTO = {
  id: string;
  title: string;
  done: boolean;
  priority: boolean;
  /** "YYYY-MM-DD" yoki null (muddatsiz) */
  dueDate: string | null;
  /** Muddat kunidagi eslatma vaqti "HH:mm" (null = eslatma yo'q) */
  remindTime: string | null;
  remindLead: number;
  remindAnchor: RemindAnchor | null;
  remindOffset: number;
};

export type TaskPatch = Partial<
  Pick<TaskDTO, "done" | "priority" | "title" | "dueDate" | "remindTime" | "remindLead" | "remindAnchor" | "remindOffset">
>;

/** "YYYY-MM-DD" -> id'lar ro'yxati (shu kuni bajarilgan odatlar) */
export type ChecksMap = Record<string, string[]>;

export const HABIT_ICONS = ["sun", "water", "book", "move", "leaf", "moon", "spark"] as const;
