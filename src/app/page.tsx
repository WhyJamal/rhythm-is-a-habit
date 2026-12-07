import { redirect } from "next/navigation";
import TrackerApp from "@/components/tracker-app";
import { auth } from "@/lib/auth";
import { monthRange, toISO } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { ReminderSettingsProvider } from "@/components/reminder-settings";
import { DEFAULT_SOLAR, parseAdjust, toMadhab, toMethod, type SolarSettings } from "@/lib/solar";
import { cleanRemind } from "@/lib/reminders";
import { toHabitColor, type ChecksMap, type HabitDTO, type IconName, type TaskDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/login");

  const now = new Date();
  const { start, end } = monthRange(now.getFullYear(), now.getMonth());

  const [habits, tasks, checkRows] = await Promise.all([
    prisma.habit.findMany({ where: { userId }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
    prisma.task.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    prisma.habitCheck.findMany({
      where: { date: { gte: start, lte: end }, habit: { userId } },
      select: { habitId: true, date: true },
    }),
  ]);

  const initialChecks: ChecksMap = {};
  for (const row of checkRows) (initialChecks[row.date] ??= []).push(row.habitId);

  const habitDTOs: HabitDTO[] = habits.map((h) => ({
    id: h.id,
    title: h.title,
    goal: h.goal,
    icon: h.icon as IconName,
    color: toHabitColor(h.color),
    remindTime: h.remindTime,
    remindLead: h.remindLead,
    remindAnchor: cleanRemind(null, 0, h.remindAnchor).remindAnchor,
    remindOffset: h.remindOffset,
  }));
  const taskDTOs: TaskDTO[] = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    done: t.done,
    priority: t.priority,
    dueDate: t.dueDate,
    remindTime: t.remindTime,
    remindLead: t.remindLead,
    remindAnchor: cleanRemind(null, 0, t.remindAnchor).remindAnchor,
    remindOffset: t.remindOffset,
  }));

  const solar: SolarSettings = {
    lat: user.lat ?? DEFAULT_SOLAR.lat,
    lon: user.lon ?? DEFAULT_SOLAR.lon,
    method: toMethod(user.prayerMethod),
    madhab: toMadhab(user.asrMadhab),
    timezone: user.timezone,
    adjust: parseAdjust(user.prayerAdjust),
  };

  return (
    <ReminderSettingsProvider value={solar}>
    <TrackerApp
      user={{ name: user.name, email: user.email }}
      initialHabits={habitDTOs}
      initialTasks={taskDTOs}
      initialChecks={initialChecks}
      initialDemo={user.demo}
      initialToday={toISO(now)}
      initialTab={tab}
    />
    </ReminderSettingsProvider>
  );
}
