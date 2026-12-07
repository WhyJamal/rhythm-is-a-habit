import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendToUser } from "@/lib/push";
import { addDays, eventMinutes, formatLead, formatMinutes, isDueAt, validTimezone, wallClock } from "@/lib/reminders";
import { anchorLabel, DEFAULT_SOLAR, parseAdjust, toMadhab, toMethod, type SolarSettings } from "@/lib/solar";

export const dynamic = "force-dynamic";

// Cron har daqiqada chaqiradi; kechikishga bardosh berish uchun oyna 3 daqiqa
const WINDOW_MIN = 3;

const hasRemind = { OR: [{ remindTime: { not: null } }, { remindAnchor: { not: null } }] };
const remindSelect = { remindTime: true, remindLead: true, remindAnchor: true, remindOffset: true } as const;

/** Bir marta yuborish uchun log yozadi; allaqachon yozilgan bo'lsa false qaytaradi. */
async function claim(kind: string, refId: string, dateKey: string) {
  try {
    await prisma.reminderLog.create({ data: { kind, refId, dateKey } });
    return true;
  } catch {
    return false;
  }
}

function bodyText(
  r: { remindLead: number; remindAnchor: string | null },
  minutes: number,
  prefix: string,
) {
  const at = r.remindAnchor ? `${anchorLabel(r.remindAnchor)} ${formatMinutes(minutes)}` : formatMinutes(minutes);
  const lead = formatLead(r.remindLead);
  return lead ? `${prefix}через ${lead} · ${at}` : `${prefix}${at}`;
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "CRON_SECRET is not set" }, { status: 500 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const now = new Date();
  let sent = 0;

  const users = await prisma.user.findMany({
    where: { pushSubs: { some: {} } },
    select: {
      id: true,
      timezone: true,
      lat: true,
      lon: true,
      prayerMethod: true,
      asrMadhab: true,
      prayerAdjust: true,
      habits: { where: hasRemind, select: { id: true, title: true, ...remindSelect } },
      tasks: {
        where: { ...hasRemind, done: false, dueDate: { not: null } },
        select: { id: true, title: true, dueDate: true, ...remindSelect },
      },
    },
  });

  for (const user of users) {
    const tz = validTimezone(user.timezone) ?? "Asia/Tashkent";
    const wall = wallClock(tz, now);
    const solar: SolarSettings = {
      lat: user.lat ?? DEFAULT_SOLAR.lat,
      lon: user.lon ?? DEFAULT_SOLAR.lon,
      method: toMethod(user.prayerMethod),
      madhab: toMadhab(user.asrMadhab),
      timezone: tz,
      adjust: parseAdjust(user.prayerAdjust),
    };

    // Odatlar: har kuni. Yarim tundan oshib ketadigan "oldin" uchun ertangi voqea ham tekshiriladi.
    for (const habit of user.habits) {
      for (const eventDate of [wall.date, addDays(wall.date, 1)]) {
        const minutes = eventMinutes(habit, eventDate, solar);
        if (minutes === null || !isDueAt(eventDate, minutes, habit.remindLead, wall, WINDOW_MIN)) continue;
        const done = await prisma.habitCheck.findUnique({
          where: { habitId_date: { habitId: habit.id, date: eventDate } },
          select: { id: true },
        });
        if (done) continue; // shu kuni allaqachon bajarilgan
        if (!(await claim("habit", habit.id, eventDate))) continue;
        sent += await sendToUser(user.id, {
          title: habit.title,
          body: bodyText(habit, minutes, habit.remindLead ? "" : "Пора: "),
          url: "/?tab=habits",
          tag: `habit-${habit.id}`,
          kind: "habit",
        });
      }
    }

    // Vazifalar: muddat kuni
    for (const task of user.tasks) {
      if (!task.dueDate) continue;
      const minutes = eventMinutes(task, task.dueDate, solar);
      if (minutes === null || !isDueAt(task.dueDate, minutes, task.remindLead, wall, WINDOW_MIN)) continue;
      if (!(await claim("task", task.id, task.dueDate))) continue;
      sent += await sendToUser(user.id, {
        title: task.title,
        body: bodyText(task, minutes, task.remindLead ? "Задача: " : "Задача на сегодня · "),
        url: "/?tab=tasks",
        tag: `task-${task.id}`,
        kind: "task",
      });
    }
  }

  return NextResponse.json({ users: users.length, sent });
}
