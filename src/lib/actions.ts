"use server";

import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { fromISO, ISO_DATE, monthRange } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { cleanRemind, validTimezone } from "@/lib/reminders";
import { ADJUSTABLE, METHOD_IDS, parseAdjust, type Adjustments } from "@/lib/solar";
import {
  HABIT_ICONS,
  toHabitColor,
  type ChecksMap,
  type HabitColor,
  type HabitDTO,
  type HabitValues,
  type IconName,
  type TaskDTO,
  type TaskPatch,
} from "@/lib/types";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  return session.user.id;
}

/* ---------- Odatlar ---------- */

export async function getMonthChecks(year: number, month0: number): Promise<ChecksMap> {
  const userId = await requireUserId();
  const { start, end } = monthRange(year, month0);
  const rows = await prisma.habitCheck.findMany({
    where: { date: { gte: start, lte: end }, habit: { userId } },
    select: { habitId: true, date: true },
  });
  const map: ChecksMap = {};
  for (const row of rows) (map[row.date] ??= []).push(row.habitId);
  return map;
}

export async function setCheck(habitId: string, date: string, checked: boolean) {
  const userId = await requireUserId();
  if (!ISO_DATE.test(date)) throw new Error("BAD_DATE");
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId }, select: { id: true } });
  if (!habit) throw new Error("NOT_FOUND");

  if (checked) {
    await prisma.habitCheck.upsert({
      where: { habitId_date: { habitId, date } },
      create: { habitId, date },
      update: {},
    });
  } else {
    await prisma.habitCheck.deleteMany({ where: { habitId, date } });
  }
}

function cleanHabit(input: HabitValues) {
  const title = input.title.trim().slice(0, 40);
  const goal = input.goal.trim().slice(0, 35);
  if (!title) throw new Error("EMPTY_TITLE");
  const icon = (HABIT_ICONS as readonly string[]).includes(input.icon) ? input.icon : "sun";
  const color: HabitColor = toHabitColor(input.color);
  return { title, goal, icon: icon as IconName, color, ...cleanRemind(input.remindTime, input.remindLead, input.remindAnchor, input.remindOffset) };
}

export async function createHabit(input: HabitValues): Promise<HabitDTO> {
  const userId = await requireUserId();
  const data = cleanHabit(input);
  const position = await prisma.habit.count({ where: { userId } });
  const habit = await prisma.habit.create({ data: { userId, position, ...data } });
  return { id: habit.id, ...data };
}

export async function updateHabit(id: string, input: HabitValues): Promise<HabitDTO> {
  const userId = await requireUserId();
  const data = cleanHabit(input);
  const res = await prisma.habit.updateMany({ where: { id, userId }, data });
  if (!res.count) throw new Error("NOT_FOUND");
  return { id, ...data };
}

export async function deleteHabit(id: string) {
  const userId = await requireUserId();
  // HabitCheck yozuvlari onDelete: Cascade orqali o'chadi
  await prisma.habit.deleteMany({ where: { id, userId } });
}

export async function resetDemo() {
  const userId = await requireUserId();
  await prisma.$transaction([
    prisma.habitCheck.deleteMany({ where: { habit: { userId } } }),
    prisma.user.update({ where: { id: userId }, data: { demo: false } }),
  ]);
}

/* ---------- Vazifalar ---------- */

export async function createTask(title: string): Promise<TaskDTO> {
  const userId = await requireUserId();
  const clean = title.trim().slice(0, 100);
  if (!clean) throw new Error("EMPTY_TITLE");
  const task = await prisma.task.create({ data: { userId, title: clean } });
  return {
    id: task.id,
    title: task.title,
    done: task.done,
    priority: task.priority,
    dueDate: task.dueDate,
    remindTime: task.remindTime,
    remindLead: task.remindLead,
    remindAnchor: cleanRemind(null, 0, task.remindAnchor).remindAnchor,
    remindOffset: task.remindOffset,
  };
}

export async function updateTask(
  id: string,
  patch: TaskPatch,
) {
  const userId = await requireUserId();
  const data: TaskPatch = {};
  if (typeof patch.done === "boolean") data.done = patch.done;
  if (typeof patch.priority === "boolean") data.priority = patch.priority;
  if (typeof patch.title === "string") {
    const title = patch.title.trim().slice(0, 100);
    if (!title) throw new Error("EMPTY_TITLE");
    data.title = title;
  }
  if (patch.dueDate === null) data.dueDate = null;
  else if (typeof patch.dueDate === "string") {
    if (!ISO_DATE.test(patch.dueDate) || Number.isNaN(fromISO(patch.dueDate).getTime())) throw new Error("BAD_DATE");
    data.dueDate = patch.dueDate;
  }
  if (
    patch.remindTime !== undefined ||
    patch.remindLead !== undefined ||
    patch.remindAnchor !== undefined ||
    patch.remindOffset !== undefined
  ) {
    // Eslatma maydonlari birga yuboriladi (interfeys doim to'rttasini jo'natadi)
    Object.assign(data, cleanRemind(patch.remindTime, patch.remindLead, patch.remindAnchor, patch.remindOffset));
  }
  await prisma.task.updateMany({ where: { id, userId }, data });
}

export async function deleteTask(id: string) {
  const userId = await requireUserId();
  await prisma.task.deleteMany({ where: { id, userId } });
}

/* ---------- Kabinet ---------- */

type Result = { ok: true } | { ok: false; error: string };

export async function updateProfile(name: string): Promise<Result> {
  const userId = await requireUserId();
  const clean = name.trim();
  if (clean.length < 2 || clean.length > 50) {
    return { ok: false, error: "Имя должно содержать от 2 до 50 символов" };
  }
  await prisma.user.update({ where: { id: userId }, data: { name: clean } });
  return { ok: true };
}

export async function changePassword(current: string, next: string): Promise<Result> {
  const userId = await requireUserId();
  if (next.length < 8 || next.length > 72) {
    return { ok: false, error: "Новый пароль должен содержать от 8 до 72 символов" };
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return { ok: false, error: "Текущий пароль указан неверно" };
  }
  const passwordHash = await bcrypt.hash(next, 12);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  return { ok: true };
}

/* ---------- Joylashuv va namoz sozlamalari ---------- */

export async function saveLocation(input: {
  name: string;
  lat: number;
  lon: number;
  method: string;
  madhab: string;
  timezone: string;
  adjust: Adjustments;
}): Promise<Result> {
  const userId = await requireUserId();
  const { lat, lon } = input;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return { ok: false, error: "Неверные координаты" };
  }
  if (!(METHOD_IDS as readonly string[]).includes(input.method)) {
    return { ok: false, error: "Неизвестный метод расчёта" };
  }
  const adjust: Adjustments = {};
  const parsed = parseAdjust(input.adjust);
  for (const key of ADJUSTABLE) if (parsed[key]) adjust[key] = parsed[key];

  await prisma.user.update({
    where: { id: userId },
    data: {
      lat,
      lon,
      locationName: input.name.trim().slice(0, 60) || null,
      prayerMethod: input.method,
      asrMadhab: input.madhab === "shafi" ? "shafi" : "hanafi",
      prayerAdjust: JSON.stringify(adjust),
      timezone: validTimezone(input.timezone) ?? "Asia/Tashkent",
    },
  });
  return { ok: true };
}
