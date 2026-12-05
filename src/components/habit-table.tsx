import Icon from "@/components/icon";
import type { ChecksMap, HabitDTO } from "@/lib/types";
import { isoOf } from "@/lib/dates";
import { cx, glass, tap } from "@/lib/ui";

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
            onClick={p.onToday}
          >
            Сегодня
            <span className="h-1.5 w-1.5 rounded-full bg-ios-blue" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto [scrollbar-color:rgba(60,60,67,0.25)_transparent] [scrollbar-width:thin]">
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
              const isBlue = habit.color === "blue";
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
                          isBlue
                            ? "bg-linear-to-br from-[#4fa8ff] to-ios-blue"
                            : "bg-linear-to-br from-[#5fe07f] to-ios-green",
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
                              ? isBlue
                                ? "border-ios-blue bg-ios-blue text-white shadow-[0_3px_8px_-2px_rgba(0,122,255,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]"
                                : "border-ios-green bg-ios-green text-white shadow-[0_3px_8px_-2px_rgba(52,199,89,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]"
                              : cx(
                                  "border-label-3 bg-g1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]",
                                  isBlue
                                    ? "text-ios-blue hover:border-ios-blue"
                                    : "text-ios-green hover:border-ios-green",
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
                    <span className={cx("text-[11px] font-bold", isBlue ? "text-ios-blue" : "text-ios-greentext")}>
                      {count}
                      <small className="pl-0.5 text-[9px] font-normal text-label-3">/{p.countDays}</small>
                    </span>
                    <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-fill">
                      <i
                        className={cx(
                          "block h-full rounded-full transition-[width] duration-500",
                          isBlue ? "bg-ios-blue" : "bg-ios-green",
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
    </section>
  );
}
