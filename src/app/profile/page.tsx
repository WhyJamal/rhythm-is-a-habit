import Link from "next/link";
import { redirect } from "next/navigation";
import Ambient from "@/components/ambient";
import BackgroundPicker from "@/components/background-picker";
import Icon from "@/components/icon";
import { NameForm, PasswordForm, SignOutButton } from "@/components/profile-forms";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { appBackground, cx, glass, tap } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/login");

  const [habits, checks, doneTasks, allTasks] = await Promise.all([
    prisma.habit.count({ where: { userId } }),
    prisma.habitCheck.count({ where: { habit: { userId } } }),
    prisma.task.count({ where: { userId, done: true } }),
    prisma.task.count({ where: { userId } }),
  ]);

  const stats = [
    { label: "Привычки", value: habits, tone: "from-[#5fe07f] to-ios-green" },
    { label: "Отметки", value: checks, tone: "from-[#4fa8ff] to-ios-blue" },
    { label: "Задачи выполнены", value: `${doneTasks}/${allTasks}`, tone: "from-[#5fe07f] to-ios-green" },
  ];
  const card = cx(glass, "rounded-[32px] p-6");

  return (
    <div className={cx("relative isolate min-h-dvh overflow-hidden px-4 py-8", appBackground)}>
      <Ambient />
      <div className="mx-auto max-w-[560px] animate-appear space-y-4">
        <Link
          href="/"
          className={cx(tap, "inline-flex items-center gap-1 text-[14px] font-medium text-ios-blue hover:opacity-70")}
        >
          <Icon name="chevron" size={15} className="rotate-180" />
          Назад
        </Link>

        <div className={cx(card, "flex items-center gap-4")}>
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-linear-to-br from-ios-green to-ios-blue text-[26px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(0,122,255,0.55)]">
            {user.name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-[24px] font-bold tracking-[-0.04em]">{user.name}</h1>
            <p className="truncate text-[13px] text-label-2">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className={cx(glass, "rounded-[26px] p-4")}>
              <div className={cx("mb-2 h-1.5 w-8 rounded-full bg-linear-to-r", s.tone)} />
              <div className="text-[24px] font-bold tracking-[-0.04em]">{s.value}</div>
              <div className="text-[11px] text-label-2">{s.label}</div>
            </div>
          ))}
        </div>

        <section className={card}>
          <h2 className="mb-4 text-[16px] font-bold tracking-[-0.02em]">Профиль</h2>
          <NameForm initialName={user.name} />
        </section>

        <section className={card}>
          <h2 className="mb-4 text-[16px] font-bold tracking-[-0.02em]">Фон</h2>
          <BackgroundPicker />
        </section>

        <section className={card}>
          <h2 className="mb-4 text-[16px] font-bold tracking-[-0.02em]">Смена пароля</h2>
          <PasswordForm />
        </section>

        <div className="flex justify-center pt-2">
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
