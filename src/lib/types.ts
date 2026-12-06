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
  | "logout";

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
};

export type TaskDTO = {
  id: string;
  title: string;
  done: boolean;
  priority: boolean;
  /** "YYYY-MM-DD" yoki null (muddatsiz) */
  dueDate: string | null;
};

/** "YYYY-MM-DD" -> id'lar ro'yxati (shu kuni bajarilgan odatlar) */
export type ChecksMap = Record<string, string[]>;

export const HABIT_ICONS = ["sun", "water", "book", "move", "leaf", "moon", "spark"] as const;
