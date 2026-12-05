import type { Prisma } from "@/generated/prisma/client";

const DEFAULT_HABITS = [
  { title: "Ранний подъём", goal: "до 07:00", icon: "sun", color: "green" },
  { title: "Вода", goal: "2 литра", icon: "water", color: "blue" },
  { title: "Чтение", goal: "20 страниц", icon: "book", color: "green" },
  { title: "Тренировка", goal: "30 минут", icon: "move", color: "blue" },
  { title: "Прогулка", goal: "8 000 шагов", icon: "leaf", color: "green" },
  { title: "Медитация", goal: "10 минут", icon: "spark", color: "blue" },
  { title: "Без соцсетей", goal: "за час до сна", icon: "moon", color: "green" },
  { title: "Сон", goal: "до 23:00", icon: "moon", color: "blue" },
] as const;

const DEFAULT_TASKS = [
  { title: "Записаться на тренировку", done: false, priority: true },
  { title: "Составить список книг", done: false, priority: false },
  { title: "Купить продукты на неделю", done: false, priority: false },
  { title: "Спланировать неделю", done: true, priority: false },
];

/** Yangi foydalanuvchiga boshlang'ich odatlar va vazifalarni yozadi (belgilarsiz, hammasi 0 dan). */
export async function seedNewUser(tx: Prisma.TransactionClient, userId: string) {
  for (const [position, h] of DEFAULT_HABITS.entries()) {
    await tx.habit.create({ data: { ...h, userId, position } });
  }

  await tx.task.createMany({ data: DEFAULT_TASKS.map((t) => ({ ...t, userId })) });
}