"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/icon";
import type { ChecksMap, HabitDTO } from "@/lib/types";
import { isoOf } from "@/lib/dates";
import { cx, glass, glassStrong, habitPalette, tap } from "@/lib/ui";

type Props = {
  habits: HabitDTO[];
  checks: ChecksMap;
  year: number;
  month0: number;
  countDays: number;
  selectedToday: number;
  dailyCounts: number[];
  total: number;
  demo: boolean;
  daysLabel: string;
  formatDay: (day: number) => string;
  onToggle: (habitId: string, day: number) => void;
  onReset: () => void;
  onToday: () => void;
  onAdd: () => void;
  onEdit: (habit: HabitDTO) => void;
};

const WEEKDAYS = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
const stickyCell =
  "sticky left-0 z-[3] bg-gsolid pl-5 text-left shadow-[1px_0_0_var(--color-sep)] max-[800px]:pl-4";

export default function HabitTable(p: Props) {
  const days = Array.from({ length: p.countDays }, (_, i) => i + 1);
  const dayIso = (day: number) => isoOf(p.year, p.month0, day);

  /* ---- Telefon: haftalik ko'rinish (7 kunlik bo'laklar, desktopdagi "N неделя" bilan bir xil) ---- */
  const weeksCount = Math.ceil(p.countDays / 7);
  const monthKey = p.year * 12 + p.month0;
  const initialWeek = p.selectedToday > 0 ? Math.floor((p.selectedToday - 1) / 7) : 0;
  const [wk, setWk] = useState({ key: monthKey, idx: initialWeek });
  if (wk.key !== monthKey) setWk({ key: monthKey, idx: initialWeek }); // oy almashsa, hafta qayta tanlanadi
  const weekIdx = Math.min(wk.idx, weeksCount - 1);
  const weekStart = weekIdx * 7 + 1;
  const weekSlots = Array.from({ length: 7 }, (_, i) => {
    const day = weekStart + i;
    return day <= p.countDays ? day : null;
  });
  const weekEnd = Math.min(weekStart + 6, p.countDays);
  const monthName = new Date(p.year, p.month0, 1).toLocaleDateString("ru-RU", { month: "long" });
  const goWeek = (delta: number) =>
    setWk({ key: monthKey, idx: Math.max(0, Math.min(weeksCount - 1, weekIdx + delta)) });
  const handleToday = () => {
    const now = new Date();
    setWk({ key: now.getFullYear() * 12 + now.getMonth(), idx: Math.floor((now.getDate() - 1) / 7) });
    p.onToday();
  };


  /* ---- Telefon: kun qatori ekran tepasiga yopishadi, jadval tugaganda silliq ketadi ---- */
  const dayRowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [pinned, setPinned] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const mq = window.matchMedia("(max-width: 800px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const row = dayRowRef.current;
      const list = listRef.current;
      const bar = barRef.current;
      if (!mq.matches || !row || !list || !bar) return setPinned(false);
      const pinTop = parseFloat(getComputedStyle(bar).top) || 8;
      const rowRect = row.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();
      // Oxirgi karta ko'tarilganda qator uni itarib, tepaga chiqib ketadi (native sticky kabi)
      const shift = Math.min(0, listRect.bottom - (pinTop + bar.offsetHeight));
      bar.style.transform = `translate3d(0, ${shift}px, 0)`;
      bar.style.left = `${rowRect.left - 8}px`;
      bar.style.width = `${rowRect.width + 16}px`;
      setPinned(rowRect.top <= pinTop && listRect.bottom > pinTop + 2);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mounted, weekIdx, p.habits.length]);

  const dayHeader = (
    <div className="grid grid-cols-7 text-center">
    {weekSlots.map((day, i) => {
      if (!day) return <span key={i} />;
      const weekday = new Date(p.year, p.month0, day).getDay();
      const weekend = weekday === 0 || weekday === 6;
      const isToday = day === p.selectedToday;
      return (
        <div key={day} className="flex flex-col items-center gap-0.5">
          <span
            className={cx(
              "text-[10px] leading-[1.5]",
              isToday ? "text-ios-blue" : weekend ? "text-ios-blue/60" : "text-label-3",
            )}
          >
            {WEEKDAYS[weekday]}
          </span>
          <b
            className={cx(
              "inline-flex h-6 min-w-6 items-center justify-center rounded-full text-[12px] font-semibold",
              isToday
                ? "bg-ios-blue text-white shadow-[0_3px_8px_-2px_rgba(0,122,255,0.6)]"
                : weekend
                  ? "text-ios-blue/60"
                  : "text-label-2",
            )}
          >
            {day}
          </b>
        </div>
      );
    })}
  </div>
  );

  return (
    <section className={cx(glass, "overflow-hidden rounded-[32px]")}>
      <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5 max-[520px]:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Icon name="grid" size={17} className="text-ios-blue" />
          <h2 className="whitespace-nowrap text-[15px] font-bold tracking-[-0.02em]">Трекер привычек</h2>
          <span className="ml-0.5 whitespace-nowrap rounded-full bg-fill px-2 py-0.5 text-[10px] font-medium leading-[1.3] text-label-2">
            {p.daysLabel}
          </span>
        </div>
        <div className="flex items-center gap-3.5 max-[520px]:gap-2">
          {p.demo && (
            <button
              className={cx(tap, "flex items-center gap-1.5 text-[11px] text-label-2 hover:text-ios-blue max-[520px]:text-[0px] max-[520px]:gap-0")}
              title="Удалить демонстрационные отметки"
              onClick={p.onReset}
            >
              Сбросить пример
              <Icon name="close" size={12} />
            </button>
          )}
          <button
            className={cx(tap, "flex items-center gap-1.5 rounded-full bg-ios-blue/10 px-3 py-1.5 text-[11px] font-semibold text-ios-blue hover:bg-ios-blue/15 active:scale-95")}
            onClick={handleToday}
          >
            Сегодня
            <span className="h-1.5 w-1.5 rounded-full bg-ios-blue" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto max-[800px]:hidden">
        <table className="w-full min-w-[1080px] table-fixed border-separate border-spacing-0 text-[11px] max-[800px]:min-w-[1100px]">
          <colgroup>
            <col className="w-[200px] max-[800px]:w-[180px] max-[520px]:w-[160px]" />
            {days.map((day) => (
              <col key={day} />
            ))}
            <col className="w-[76px]" />
          </colgroup>
          <thead>
            <tr className="h-[26px]">
              <th
                rowSpan={2}
                className={cx(stickyCell, "bg-gsolid-2 text-[11px] font-medium text-label-2")}
              >
                Привычка <span className="ml-1.5 text-[10px] text-label-3">{p.habits.length}</span>
              </th>
              {Array.from({ length: Math.ceil(p.countDays / 7) }, (_, i) => (
                <th
                  key={i}
                  colSpan={Math.min(7, p.countDays - i * 7)}
                  className={cx(
                    "border-b border-r border-t border-edge text-[10px] font-medium tracking-[0.01em] text-label-2",
                    i % 2 ? "bg-ios-blue/[0.08]" : "bg-ios-green/[0.1]",
                  )}
                >
                  {i + 1} неделя
                </th>
              ))}
              <th rowSpan={2} className="bg-fill/60 text-[10px] font-medium text-label-2">
                Итого
              </th>
            </tr>
            <tr className="h-[46px]">
              {days.map((day) => {
                const weekday = new Date(p.year, p.month0, day).getDay();
                const weekend = weekday === 0 || weekday === 6;
                const isToday = day === p.selectedToday;
                return (
                  <th
                    id={`day-${day}`}
                    key={day}
                    className={cx(
                      "border-b border-sep text-center font-medium",
                      isToday && "bg-ios-blue/[0.05]",
                    )}
                  >
                    <span
                      className={cx(
                        "block text-[9px] leading-[1.5]",
                        isToday ? "text-ios-blue" : weekend ? "text-ios-blue/60" : "text-label-3",
                      )}
                    >
                      {WEEKDAYS[weekday]}
                    </span>
                    <b
                      className={cx(
                        "text-[11px] font-semibold",
                        isToday
                          ? "inline-flex h-[22px] w-[22px] items-center justify-center rounded-full bg-ios-blue text-white shadow-[0_3px_8px_-2px_rgba(0,122,255,0.6)]"
                          : weekend
                            ? "text-ios-blue/60"
                            : "text-label-2",
                      )}
                    >
                      {day}
                    </b>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {p.habits.map((habit) => {
              const pal = habitPalette[habit.color];
              const count = days.filter((day) => (p.checks[dayIso(day)] ?? []).includes(habit.id)).length;
              return (
                <tr key={habit.id} className="group/row h-[46px] min-[1500px]:h-[49px]">
                  <th
                    scope="row"
                    className={cx(
                      stickyCell,
                      "border-b border-sep-2 font-medium transition group-hover/row:bg-gsolid-hi",
                    )}
                  >
                    <div className="flex items-center gap-2.5 pr-2">
                      <span
                        className={cx(
                          "grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[10px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]",
                          pal.icon,
                        )}
                      >
                        <Icon name={habit.icon} size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <b className="block truncate text-[12px] font-semibold tracking-[-0.01em]">
                          {habit.title}
                        </b>
                        <small className="mt-0.5 block truncate text-[10px] font-normal text-label-2">
                          {habit.goal}
                        </small>
                      </span>
                      <button
                        onClick={() => p.onEdit(habit)}
                        aria-label={`Изменить: ${habit.title}`}
                        title="Изменить / удалить"
                        className={cx(
                          tap,
                          "grid h-6 w-6 shrink-0 place-items-center rounded-full text-label-3 hover:bg-fill hover:text-ios-blue active:scale-90",
                          "opacity-60 group-hover/row:opacity-100 max-[800px]:opacity-100",
                        )}
                      >
                        <Icon name="edit" size={13} />
                      </button>
                    </div>
                  </th>
                  {days.map((day) => {
                    const checked = (p.checks[dayIso(day)] ?? []).includes(habit.id);
                    return (
                      <td
                        key={day}
                        className={cx(
                          "border-b border-r border-sep-2 text-center transition group-hover/row:bg-g1",
                          day === p.selectedToday && "bg-ios-blue/[0.05]",
                        )}
                      >
                        <button
                          onClick={() => p.onToggle(habit.id, day)}
                          className={cx(
                            tap,
                            "group/cell relative inline-grid h-[22px] w-[22px] place-items-center rounded-[7px] border-[1.5px] align-middle max-[800px]:h-6 max-[800px]:w-6",
                            "hover:scale-110 active:scale-90",
                            checked
                              ? pal.checked
                              : cx(
                                  "border-label-3 bg-g1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]",
                                  pal.idle,
                                ),
                          )}
                          aria-label={`${habit.title}, ${p.formatDay(day)}: ${checked ? "снять отметку" : "выполнить"}`}
                          aria-pressed={checked}
                        >
                          <Icon
                            name="check"
                            size={12}
                            className={cx(
                              "stroke-[3] transition duration-200",
                              checked
                                ? "scale-100 opacity-100"
                                : "scale-[0.4] opacity-0 group-hover/cell:scale-80 group-hover/cell:opacity-30",
                            )}
                          />
                        </button>
                      </td>
                    );
                  })}
                  <td className="border-b border-sep-2 px-4">
                    <span className={cx("text-[11px] font-bold", pal.text)}>
                      {count}
                      <small className="pl-0.5 text-[9px] font-normal text-label-3">/{p.countDays}</small>
                    </span>
                    <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-fill">
                      <i
                        className={cx(
                          "block h-full rounded-full transition-[width] duration-500",
                          pal.bar,
                        )}
                        style={{ width: `${(count / p.countDays) * 100}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr className="h-[38px]">
              <th className={cx(stickyCell, "bg-gsolid-2 text-[10px] font-medium text-label-2")}>За день</th>
              {p.dailyCounts.map((count, i) => (
                <td
                  key={i}
                  className={cx("text-center text-[9px] text-label-3", i + 1 === p.selectedToday && "bg-ios-blue/[0.05]")}
                >
                  <span
                    className={
                      count === p.habits.length && count ? "font-bold text-ios-greentext" : undefined
                    }
                  >
                    {count ? Math.round((count / p.habits.length) * 100) : "—"}
                    {count > 0 && <small className="text-[7px]">%</small>}
                  </span>
                </td>
              ))}
              <td className="text-center text-[11px] font-bold text-ios-blue">{p.total}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ---------- Telefon: haftalik ko'rinish ---------- */}
      <div className="px-4 pb-4 min-[801px]:hidden">
        <div className="mb-3 flex items-center justify-between rounded-full bg-fill px-1.5 py-1">
          <button
            onClick={() => goWeek(-1)}
            disabled={weekIdx === 0}
            aria-label="Предыдущая неделя"
            className={cx(tap, "grid h-9 w-9 place-items-center rounded-full text-ios-blue active:scale-90")}
          >
            <Icon name="chevron" size={16} className="rotate-180" />
          </button>
          <div className="text-center leading-tight">
            <b className="block text-[13px] font-semibold">
              {weekStart}–{weekEnd} {monthName}
            </b>
            <small className="text-[10px] text-label-2">
              {weekIdx + 1} неделя из {weeksCount}
            </small>
          </div>
          <button
            onClick={() => goWeek(1)}
            disabled={weekIdx === weeksCount - 1}
            aria-label="Следующая неделя"
            className={cx(tap, "grid h-9 w-9 place-items-center rounded-full text-ios-blue active:scale-90")}
          >
            <Icon name="chevron" size={16} />
          </button>
        </div>

        <div ref={dayRowRef} className="mb-1 px-3">
          {dayHeader}
        </div>

        <ul ref={listRef} className="flex flex-col gap-2.5">
          {p.habits.map((habit) => {
            const pal = habitPalette[habit.color];
            const count = Array.from({ length: p.countDays }, (_, i) => i + 1).filter((day) =>
              (p.checks[dayIso(day)] ?? []).includes(habit.id),
            ).length;
            return (
              <li key={habit.id} className="rounded-[22px] bg-g2 px-3 pb-3 pt-2.5 shadow-[inset_0_0_0_1px_var(--color-sep-2)]">
                <div className="mb-2.5 flex items-center gap-2.5">
                  <span
                    className={cx(
                      "grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[10px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]",
                      pal.icon,
                    )}
                  >
                    <Icon name={habit.icon} size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[13px] font-semibold tracking-[-0.01em]">{habit.title}</b>
                    <small className="mt-0.5 block truncate text-[10px] font-normal text-label-2">{habit.goal}</small>
                  </span>
                  <span className={cx("shrink-0 text-[12px] font-bold", pal.text)}>
                    {count}
                    <small className="pl-0.5 text-[9px] font-normal text-label-3">/{p.countDays}</small>
                  </span>
                  <button
                    onClick={() => p.onEdit(habit)}
                    aria-label={`Изменить: ${habit.title}`}
                    className={cx(
                      tap,
                      "grid h-8 w-8 shrink-0 place-items-center rounded-full text-label-3 active:scale-90 active:bg-fill",
                    )}
                  >
                    <Icon name="edit" size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-7 justify-items-center">
                  {weekSlots.map((day, i) => {
                    if (!day) return <span key={i} />;
                    const checked = (p.checks[dayIso(day)] ?? []).includes(habit.id);
                    return (
                      <button
                        key={day}
                        onClick={() => p.onToggle(habit.id, day)}
                        className={cx(
                          tap,
                          "grid h-10 w-10 place-items-center rounded-full border-[1.5px] active:scale-90",
                          checked
                            ? pal.checked
                            : cx("border-label-3 bg-g1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]", pal.idle),
                          !checked && day === p.selectedToday && "border-ios-blue/60",
                        )}
                        aria-label={`${habit.title}, ${p.formatDay(day)}: ${checked ? "снять отметку" : "выполнить"}`}
                        aria-pressed={checked}
                      >
                        <Icon
                          name="check"
                          size={16}
                          className={cx(
                            "stroke-[3] transition duration-200",
                            checked ? "scale-100 opacity-100" : "scale-[0.4] opacity-0",
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-fill">
                  <i
                    className={cx("block h-full rounded-full transition-[width] duration-500", pal.bar)}
                    style={{ width: `${(count / p.countDays) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-3 flex items-center">
          <span className="w-0 shrink-0" />
          <div className="grid flex-1 grid-cols-7 text-center text-[10px] text-label-3">
            {weekSlots.map((day, i) => {
              if (!day) return <span key={i} />;
              const count = p.dailyCounts[day - 1] ?? 0;
              return (
                <span
                  key={day}
                  className={count === p.habits.length && count ? "font-bold text-ios-greentext" : undefined}
                >
                  {count ? Math.round((count / p.habits.length) * 100) : "—"}
                  {count > 0 && <small className="text-[7px]">%</small>}
                </span>
              );
            })}
          </div>
        </div>
        <p className="mt-1 text-center text-[10px] text-label-3">
          % выполнено за день · всего за месяц: <b className="text-ios-blue">{p.total}</b>
        </p>
      </div>

      <button
        className={cx(
          tap,
          "flex w-full items-center gap-2 border-t border-edge bg-g2 px-6 py-3.5 text-left text-[12px] font-medium text-ios-blue hover:bg-g1 max-[520px]:px-4",
        )}
        onClick={p.onAdd}
      >
        <Icon name="plus" size={14} />
        Добавить привычку
      </button>

      {mounted &&
        createPortal(
          <div
            ref={barRef}
            aria-hidden="true"
            className={cx(
              glassStrong,
              "fixed top-[calc(env(safe-area-inset-top,0px)+8px)] z-30 rounded-[20px] px-5 py-1.5 transition-opacity duration-150 min-[801px]:hidden",
              pinned ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            {dayHeader}
          </div>,
          document.body,
        )}
    </section>
  );
}