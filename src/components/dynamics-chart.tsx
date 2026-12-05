"use client";

import { useState } from "react";
import Icon from "@/components/icon";
import { cx, glass, tap } from "@/lib/ui";

type Props = {
  dailyCounts: number[];
  habitsCount: number;
  countDays: number;
  percent: number;
  monthLabel: string;
  daysLabel: string;
  selectedToday: number;
  formatDay: (day: number) => string;
};

const chartWidth = 1000;
const chartHeight = 145;
const chartBase = 161;

export default function DynamicsChart(p: Props) {
  const [mode, setMode] = useState<"mixed" | "line">("mixed");
  const [hoverDay, setHoverDay] = useState<number | null>(null);
  const days = Array.from({ length: p.countDays }, (_, i) => i + 1);
  const habitsMax = Math.max(p.habitsCount, 1);

  const pointX = (i: number) => 15 + (i * (chartWidth - 30)) / Math.max(1, p.countDays - 1);
  const pointY = (i: number) => chartBase - (p.dailyCounts[i] / habitsMax) * chartHeight;
  const line = days.map((_, i) => `${i === 0 ? "M" : "L"}${pointX(i)},${pointY(i)}`).join(" ");
  const area = `${line} L${pointX(p.countDays - 1)},${chartBase} L15,${chartBase} Z`;

  return (
    <section className={cx(glass, "min-w-0 overflow-hidden rounded-[32px]")}>
      <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 max-[520px]:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Icon name="trend" size={17} className="text-ios-green" />
          <h2 className="whitespace-nowrap text-[15px] font-bold tracking-[-0.02em]">Динамика</h2>
          <span className="pl-0.5 text-[10px] capitalize text-label-2">{p.monthLabel}</span>
        </div>
        <div className="flex gap-0.5 rounded-[10px] bg-fill p-[3px]" aria-label="Вид диаграммы">
          {(
            [
              ["mixed", "chart", "Линия и столбцы"],
              ["line", "trend", "Линейный график"],
            ] as const
          ).map(([value, icon, label]) => (
            <button
              key={value}
              onClick={() => setMode(value)}
              aria-label={label}
              aria-pressed={mode === value}
              className={cx(
                tap,
                "grid h-[24px] w-[30px] place-items-center rounded-[8px]",
                mode === value
                  ? "bg-g3 text-ios-blue shadow-[0_2px_5px_rgba(0,0,0,0.12)]"
                  : "text-label-2 hover:text-ink",
              )}
            >
              <Icon name={icon} size={14} />
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-10 items-baseline gap-2.5 px-6 max-[520px]:px-4">
        <strong className="text-[30px] font-bold tracking-[-0.04em] text-ink">
          {hoverDay !== null ? Math.round((p.dailyCounts[hoverDay] / habitsMax) * 100) : p.percent}
          <small className="ml-0.5 text-[16px] font-semibold">%</small>
        </strong>
        <span className="text-[11px] text-label-2">
          {hoverDay !== null
            ? `${p.formatDay(hoverDay + 1)} · ${p.dailyCounts[hoverDay]} из ${p.habitsCount}`
            : "выполнено за месяц"}
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-[11px] text-label-2">
          <i className="block h-1.5 w-1.5 rounded-full bg-ios-green shadow-[0_0_0_3px_rgba(52,199,89,0.18)]" />
          Прогресс
        </span>
      </div>

      <div
        className="flex h-[176px] gap-2.5 pb-4 pl-4 pr-[22px] pt-2.5 min-[1500px]:h-[190px] max-[800px]:h-[190px] max-[520px]:gap-1.5 max-[520px]:pl-2.5 max-[520px]:pr-4"
        onMouseLeave={() => setHoverDay(null)}
      >
        <div className="flex w-7 shrink-0 flex-col justify-between pb-[17px] text-right text-[9px] text-label-3">
          <span>100%</span>
          <span>75%</span>
          <span>50%</span>
          <span>25%</span>
          <span>0%</span>
        </div>
        <div className="relative mb-4 mt-[3px] min-w-0 flex-1">
          <div className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} className="block w-full border-t border-dashed border-sep" />
            ))}
          </div>

          <div
            className={cx(
              "absolute inset-0 flex items-end justify-between gap-1 px-px transition-opacity duration-300 max-[520px]:gap-0.5",
              mode === "line" && "opacity-0",
            )}
          >
            {days.map((day, i) => (
              <div
                key={day}
                className={cx(
                  "min-h-[2px] max-w-[22px] flex-1 rounded-t-[6px] rounded-b-[2px] border border-b-0 border-edge-2 shadow-[inset_1px_0_0_rgba(255,255,255,0.5)] transition-[height,background] duration-500 max-[520px]:rounded-t-[4px]",
                  hoverDay === i
                    ? "bg-linear-to-b from-ios-green/70 to-ios-blue/40"
                    : i % 3 === 2
                      ? "bg-linear-to-b from-ios-blue/45 to-ios-blue/12"
                      : "bg-linear-to-b from-ios-green/45 to-ios-green/12",
                )}
                style={{ height: `${(p.dailyCounts[i] / habitsMax) * 100}%` }}
              />
            ))}
          </div>

          <svg
            className="pointer-events-none absolute -top-px left-0 h-[calc(100%+11px)] w-full overflow-visible"
            viewBox={`0 0 ${chartWidth} 175`}
            preserveAspectRatio="none"
            role="img"
            aria-label="График выполнения привычек за месяц"
          >
            <defs>
              <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34c759" stopOpacity=".28" />
                <stop offset="100%" stopColor="#007aff" stopOpacity=".02" />
              </linearGradient>
              <linearGradient id="line-color">
                <stop offset="0%" stopColor="#34c759" />
                <stop offset="100%" stopColor="#007aff" />
              </linearGradient>
              <filter id="line-glow" x="-10%" y="-50%" width="120%" height="200%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>
            <path d={area} fill="url(#area-fill)" className="transition-[d] duration-500" />
            <path
              d={line}
              stroke="url(#line-color)"
              strokeWidth="7"
              opacity=".22"
              fill="none"
              filter="url(#line-glow)"
              className="transition-[d] duration-500"
            />
            <path
              d={line}
              stroke="url(#line-color)"
              strokeWidth="2.8"
              vectorEffect="non-scaling-stroke"
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="transition-[d] duration-500"
            />
            {hoverDay !== null && (
              <>
                <line
                  x1={pointX(hoverDay)}
                  x2={pointX(hoverDay)}
                  y1="5"
                  y2={chartBase}
                  stroke="#007aff"
                  strokeDasharray="3 5"
                  opacity=".45"
                />
                <circle
                  cx={pointX(hoverDay)}
                  cy={pointY(hoverDay)}
                  r="5"
                  fill="#fff"
                  stroke="#007aff"
                  strokeWidth="2.5"
                />
              </>
            )}
          </svg>

          <div className="absolute inset-0 flex">
            {days.map((day, i) => (
              <button
                key={day}
                className="flex-1 cursor-crosshair outline-none"
                onMouseEnter={() => setHoverDay(i)}
                onFocus={() => setHoverDay(i)}
                onBlur={() => setHoverDay(null)}
                onClick={() => setHoverDay(i)}
                aria-label={`${p.formatDay(day)}: ${p.dailyCounts[i]} из ${p.habitsCount}`}
              />
            ))}
          </div>

          <div className="absolute top-[calc(100%+7px)] flex w-full justify-between text-[9px] text-label-3">
            {days.map((day) => (
              <span
                key={day}
                className={cx("flex-1 text-center", day === p.selectedToday && "font-bold text-ios-blue")}
              >
                {day === 1 || (day % 5 === 0 && p.countDays - day > 1) || day === p.countDays ? day : ""}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2.5 border-t border-edge px-6 py-3 text-[10px] text-label-2 max-[520px]:px-4">
        <span className="flex items-center gap-1.5">
          <i className="block h-1 w-1 rounded-full bg-ios-green" />
          {p.habitsCount} привычек · {p.daysLabel}
        </span>
        <span className="flex items-center gap-1.5">
          Обновляется с каждой отметкой
          <Icon name="spark" size={11} />
        </span>
      </div>
    </section>
  );
}
