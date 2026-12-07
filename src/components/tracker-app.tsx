"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Ambient from "@/components/ambient";
import Brand from "@/components/brand";
import DynamicsChart from "@/components/dynamics-chart";
import HabitModal from "@/components/habit-modal";
import HabitTable from "@/components/habit-table";
import Icon from "@/components/icon";
import SummaryCards from "@/components/summary-cards";
import TasksPanel from "@/components/tasks-panel";
import { ThemeButton } from "@/components/theme-toggle";
import UserMenu from "@/components/user-menu";
import {
  createHabit,
  createTask,
  deleteHabit,
  deleteTask,
  getMonthChecks,
  resetDemo,
  setCheck,
  updateHabit,
  updateTask,
} from "@/lib/actions";
import { fromISO, isoOf, toISO } from "@/lib/dates";
import type { ChecksMap, HabitDTO, HabitValues, IconName, TaskDTO, TaskPatch } from "@/lib/types";
import { appBackground, btnPrimary, cx, glass, tap } from "@/lib/ui";

type Page = "Обзор" | "Привычки" | "Задачи";

// Havoladagi ?tab=... qiymatlari (F5 bosilganda shu sahifa qoladi)
const PAGE_SLUG: Record<Page, string> = { "Обзор": "overview", "Привычки": "habits", "Задачи": "tasks" };
const pageFromSlug = (slug?: string | null): Page =>
  (Object.keys(PAGE_SLUG) as Page[]).find((p) => PAGE_SLUG[p] === slug) ?? "Обзор";

type Props = {
  user: { name: string; email: string };
  initialHabits: HabitDTO[];
  initialTasks: TaskDTO[];
  initialChecks: ChecksMap;
  initialDemo: boolean;
  initialToday: string;
  initialTab?: string;
};

const NAV: { name: Page; icon: IconName }[] = [
  { name: "Обзор", icon: "grid" },
  { name: "Привычки", icon: "calendar" },
  { name: "Задачи", icon: "list" },
];

const monthId = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

export default function TrackerApp({
  user,
  initialHabits,
  initialTasks,
  initialChecks,
  initialDemo,
  initialToday,
  initialTab,
}: Props) {
  const [today, setToday] = useState(() => fromISO(initialToday));
  const [month, setMonth] = useState(() => {
    const t = fromISO(initialToday);
    return new Date(t.getFullYear(), t.getMonth(), 1);
  });
  const [page, setPage] = useState<Page>(() => pageFromSlug(initialTab));

  // Sahifani almashtirganda manzil ham o'zgaradi (server so'rovisiz); orqaga/oldinga tugmalari ham ishlaydi
  const goPage = useCallback((next: Page) => {
    setPage(next);
    const url = next === "Обзор" ? window.location.pathname : `${window.location.pathname}?tab=${PAGE_SLUG[next]}`;
    if (url !== window.location.pathname + window.location.search) window.history.pushState(null, "", url);
  }, []);
  useEffect(() => {
    const onPop = () => setPage(pageFromSlug(new URLSearchParams(window.location.search).get("tab")));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const [habits, setHabits] = useState(initialHabits);
  const [tasks, setTasks] = useState(initialTasks);
  const [checks, setChecks] = useState<ChecksMap>(initialChecks);
  const [demo, setDemo] = useState(initialDemo);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<HabitDTO | null>(null);
  const [taskEditing, setTaskEditing] = useState(false);

  const opener = useRef<HTMLButtonElement>(null);
  const loadedMonths = useRef(new Set([monthId(month)]));

  // Brauzerdagi haqiqiy sana serverdagidan farq qilsa (vaqt zonasi), to'g'rilab olamiz.
  useEffect(() => {
    const real = new Date();
    real.setHours(0, 0, 0, 0);
    if (toISO(real) !== toISO(today)) {
      setMonth((prev) =>
        prev.getFullYear() === today.getFullYear() && prev.getMonth() === today.getMonth()
          ? new Date(real.getFullYear(), real.getMonth(), 1)
          : prev,
      );
      setToday(real);
    }
    // faqat birinchi renderdan keyin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Boshqa oyga o'tilganda uning belgilarini bazadan yuklaymiz.
  useEffect(() => {
    const id = monthId(month);
    if (loadedMonths.current.has(id)) return;
    loadedMonths.current.add(id);
    getMonthChecks(month.getFullYear(), month.getMonth())
      .then((loaded) => setChecks((prev) => ({ ...prev, ...loaded })))
      .catch(() => loadedMonths.current.delete(id));
  }, [month]);

  const year = month.getFullYear();
  const month0 = month.getMonth();
  const countDays = new Date(year, month0 + 1, 0).getDate();
  const days = Array.from({ length: countDays }, (_, i) => i + 1);
  const todayMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const isCurrentMonth = month0 === today.getMonth() && year === today.getFullYear();
  const selectedToday = isCurrentMonth ? today.getDate() : -1;
  const monthLabel = month.toLocaleDateString("ru-RU", { month: "long" });
  const daysLabel = `${countDays} ${countDays === 31 ? "день" : "дней"}`;
  const formatDay = useCallback(
    (day: number) =>
      new Date(year, month0, day).toLocaleDateString("ru-RU", { day: "numeric", month: "long" }),
    [year, month0],
  );

  const habitIds = new Set(habits.map((h) => h.id));
  const dailyCounts = days.map(
    (day) => (checks[isoOf(year, month0, day)] ?? []).filter((id) => habitIds.has(id)).length,
  );
  const total = dailyCounts.reduce((a, b) => a + b, 0);
  const elapsed = isCurrentMonth ? today.getDate() : month < todayMonth ? countDays : 0;
  const percent =
    habits.length && elapsed
      ? Math.round(
          (dailyCounts.slice(0, elapsed).reduce((a, b) => a + b, 0) / (habits.length * elapsed)) * 100,
        )
      : 0;
  const perfectDays = dailyCounts.filter((c) => c === habits.length && c > 0).length;
  const pendingTasks = tasks.filter((t) => !t.done).length;

  const changeMonth = (amount: number) => setMonth(new Date(year, month0 + amount, 1));

  /* ---- Odatlar ---- */

  const applyCheck = (habitId: string, date: string, checked: boolean) =>
    setChecks((prev) => {
      const current = prev[date] ?? [];
      const has = current.includes(habitId);
      if (checked === has) return prev;
      return { ...prev, [date]: checked ? [...current, habitId] : current.filter((x) => x !== habitId) };
    });

  const toggleCheck = (habitId: string, day: number) => {
    const date = isoOf(year, month0, day);
    const next = !(checks[date] ?? []).includes(habitId);
    applyCheck(habitId, date, next);
    setCheck(habitId, date, next).catch(() => applyCheck(habitId, date, !next));
  };

  const closeModal = useCallback(() => {
    setModal(false);
    setEditing(null);
    opener.current?.focus();
  }, []);

  const addHabit = async (values: HabitValues) => {
    const habit = await createHabit(values);
    setHabits((prev) => [...prev, habit]);
    closeModal();
  };

  const openEdit = (habit: HabitDTO) => {
    setEditing(habit);
    setModal(true);
  };

  const saveHabit = async (values: HabitValues) => {
    if (!editing) return addHabit(values);
    const updated = await updateHabit(editing.id, values);
    setHabits((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
    closeModal();
  };

  const removeHabit = async () => {
    if (!editing) return;
    const id = editing.id;
    await deleteHabit(id);
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setChecks((prev) =>
      Object.fromEntries(Object.entries(prev).map(([d, ids]) => [d, ids.filter((x) => x !== id)])),
    );
    closeModal();
  };

  const resetExample = () => {
    setChecks({});
    setDemo(false);
    resetDemo().catch(() => setDemo(true));
  };

  const scrollToToday = () => {
    setMonth(todayMonth);
    document.getElementById(`day-${today.getDate()}`)?.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: "smooth",
    });
  };

  /* ---- Vazifalar ---- */

  const addTask = async (title: string) => {
    const task = await createTask(title);
    setTasks((prev) => [...prev, task]);
  };

  const patchTask = (id: string, patch: TaskPatch) => {
    const snapshot = tasks;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    updateTask(id, patch).catch(() => setTasks(snapshot));
  };

  const removeTask = (id: string) => {
    const snapshot = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    deleteTask(id).catch(() => setTasks(snapshot));
  };

  return (
    <div
      className={cx(
        "relative isolate min-h-dvh overflow-hidden px-[38px] pt-[23px] min-[1500px]:pt-[30px] max-[1150px]:px-6 max-[800px]:px-[18px] max-[800px]:pt-4 max-[800px]:pb-[calc(96px+env(safe-area-inset-bottom,0px))] max-[520px]:px-3 max-[520px]:pt-3",
        appBackground,
      )}
    >
      <Ambient />

      <header
        className={cx(
          glass,
          "relative z-40 mx-auto flex h-[64px] max-w-[1440px] items-center justify-between rounded-[32px] px-6 max-[800px]:h-[60px] max-[800px]:px-4",
        )}
      >
        <button
          className={cx(tap, "rounded-xl active:scale-95")}
          onClick={() => goPage("Обзор")}
          aria-label="Ритм — обзор"
        >
          <Brand />
        </button>

        <nav
          aria-label="Навигация"
          className="absolute left-1/2 flex -translate-x-1/2 gap-0.5 rounded-[14px] bg-fill p-[3px] max-[800px]:hidden"
        >
          {NAV.map((item) => (
            <button
              key={item.name}
              onClick={() => goPage(item.name)}
              className={cx(
                tap,
                "flex items-center justify-center gap-1.5 rounded-[11px] px-[18px] py-2 text-[12px] font-semibold max-[800px]:px-3 max-[520px]:gap-1 max-[520px]:px-2.5 max-[520px]:text-[11px]",
                page === item.name
                  ? "bg-g3 text-ink shadow-[0_2px_8px_-1px_rgba(0,0,0,0.15),0_0_0_0.5px_rgba(0,0,0,0.04)]"
                  : "text-label-2 hover:text-ink",
              )}
            >
              <Icon name={item.icon} size={15} className="max-[520px]:hidden" />
              <span>{item.name}</span>
              {item.name === "Задачи" && (
                <b className="rounded-full bg-ios-blue px-1.5 py-px text-[10px] font-semibold text-white">
                  {pendingTasks}
                </b>
              )}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeButton />
          <UserMenu name={user.name} email={user.email} />
        </div>
      </header>

      <main className="mx-auto max-w-[1440px]">
        <div className="flex items-center justify-between gap-4 px-px pb-[22px] pt-[29px] min-[1500px]:pb-[27px] min-[1500px]:pt-[35px] max-[520px]:flex-wrap max-[520px]:gap-4 max-[520px]:px-[3px] max-[520px]:pb-[18px] max-[520px]:pt-6">
          <div className="flex items-center gap-4 max-[800px]:gap-3 max-[520px]:w-full">
            <h1 className="text-[32px] font-bold leading-[1.2] tracking-[-0.045em] max-[800px]:text-[28px]">
              {page === "Обзор" ? "Мой ритм" : page}
            </h1>
            <span className="h-[18px] w-px bg-label-3" />
            <span className="text-[13px] text-label-2">
              {today.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
            </span>
          </div>
          <div className="flex items-center gap-2.5 max-[520px]:w-full max-[520px]:justify-between">
            {page !== "Задачи" && (
              <div className={cx(glass, "flex h-10 items-center rounded-full p-1")}>
                <button
                  onClick={() => changeMonth(-1)}
                  aria-label="Предыдущий месяц"
                  className={cx(tap, "grid h-8 w-8 place-items-center rounded-full text-ios-blue hover:bg-g3 active:scale-90")}
                >
                  <Icon name="chevron" className="rotate-180" size={14} />
                </button>
                <span className="min-w-[124px] text-center text-[12px] font-semibold capitalize text-ink max-[520px]:min-w-[110px]">
                  {monthLabel} <b className="ml-1 font-normal text-label-2">{year}</b>
                </span>
                <button
                  onClick={() => changeMonth(1)}
                  aria-label="Следующий месяц"
                  className={cx(tap, "grid h-8 w-8 place-items-center rounded-full text-ios-blue hover:bg-g3 active:scale-90")}
                >
                  <Icon name="chevron" size={14} />
                </button>
              </div>
            )}
            <button
              className={btnPrimary}
              ref={opener}
              onClick={() => {
                if (page === "Задачи") document.getElementById("task-input")?.focus();
                else setModal(true);
              }}
            >
              <Icon name="plus" size={16} />
              {page === "Задачи" ? "Задача" : "Привычка"}
            </button>
          </div>
        </div>

        {page !== "Задачи" && (
            <HabitTable
              habits={habits}
              checks={checks}
              year={year}
              month0={month0}
              countDays={countDays}
              selectedToday={selectedToday}
              dailyCounts={dailyCounts}
              total={total}
              demo={demo}
              daysLabel={daysLabel}
              formatDay={formatDay}
              onToggle={toggleCheck}
              onReset={resetExample}
              onToday={scrollToToday}
              onAdd={() => setModal(true)}
              onEdit={openEdit}
            />
        )}

        <div
          className={cx(
            "mt-[18px] grid items-start gap-[18px] min-[1500px]:mt-[22px] max-[800px]:mt-[15px] max-[800px]:gap-[15px]",
            page !== "Обзор"
              ? "grid-cols-[minmax(0,1fr)]"
              : "grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] max-[1150px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] max-[800px]:grid-cols-1",
          )}
        >
          {page !== "Задачи" && (
            <DynamicsChart
              dailyCounts={dailyCounts}
              habitsCount={habits.length}
              countDays={countDays}
              percent={percent}
              monthLabel={monthLabel}
              daysLabel={daysLabel}
              selectedToday={selectedToday}
              formatDay={formatDay}
            />
          )}
          {page !== "Привычки" && (
            <TasksPanel
              tasks={tasks}
              expanded={page === "Задачи"}
              onAdd={addTask}
              onToggle={(id) => patchTask(id, { done: !tasks.find((t) => t.id === id)?.done })}
              onPriority={(id) => patchTask(id, { priority: !tasks.find((t) => t.id === id)?.priority })}
              onEdit={patchTask}
              onEditingChange={setTaskEditing}
              onDelete={removeTask}
            />
          )}
        </div>

        {page !== "Задачи" && (
          <SummaryCards
            habitsCount={habits.length}
            total={total}
            percent={percent}
            perfectDays={perfectDays}
          />
        )}

        <footer className="flex items-center gap-4 px-1 pb-5 pt-[22px] text-[11px] text-label-2 max-[520px]:text-[10px]">
          <span className="flex items-center gap-[7px]">
            <span className="h-1 w-1 rounded-full bg-ios-green" />В вашем темпе.
          </span>
          <span className="ml-auto">Данные сохраняются в вашем аккаунте</span>
          <button
            className={cx(tap, "ml-[7px] flex items-center gap-[7px] hover:text-ios-blue")}
            onClick={() => {
              setMonth(todayMonth);
              goPage("Обзор");
            }}
          >
            {today.getFullYear()}
            <Icon name="leaf" size={12} />
          </button>
        </footer>
      </main>

      {/* ---------- Telefon: pastdagi iOS uslubidagi tab bar ---------- */}
      <nav
        aria-label="Навигация"
        className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom,0px),12px)] min-[801px]:hidden"
      >
        <div className={cx(glass, "mx-auto grid max-w-[420px] grid-cols-3 gap-1 rounded-[30px] p-1.5")}>
          {NAV.map((item) => {
            const active = page === item.name;
            return (
              <button
                key={item.name}
                onClick={() => {
                  goPage(item.name);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                aria-current={active ? "page" : undefined}
                className={cx(
                  tap,
                  "relative flex flex-col items-center gap-0.5 rounded-[24px] px-2 pb-1.5 pt-2 text-[10px] font-semibold active:scale-95",
                  active
                    ? "bg-g3 text-ios-blue shadow-[0_2px_10px_-2px_rgba(0,0,0,0.18),0_0_0_0.5px_rgba(0,0,0,0.05)]"
                    : "text-label-2",
                )}
              >
                <span className="relative">
                  <Icon name={item.icon} size={22} />
                  {item.name === "Задачи" && pendingTasks > 0 && (
                    <b className="absolute -right-2.5 -top-1.5 min-w-[16px] rounded-full bg-ios-red px-1 text-center text-[10px] font-semibold leading-4 text-white">
                      {pendingTasks}
                    </b>
                  )}
                </span>
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {taskEditing && (
        <div
          aria-hidden
          className="fixed inset-0 z-[45] animate-appear bg-black/25 backdrop-blur-[3px] dark:bg-black/50"
        />
      )}

      {modal && (
        <HabitModal
          key={editing?.id ?? "new"}
          habit={editing}
          onClose={closeModal}
          onSave={saveHabit}
          onDelete={editing ? removeHabit : undefined}
        />
      )}
    </div>
  );
}