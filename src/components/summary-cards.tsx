import type { CSSProperties } from "react";
import Icon from "@/components/icon";
import { cx, glass } from "@/lib/ui";

type Props = {
  habitsCount: number;
  total: number;
  percent: number;
  perfectDays: number;
};

const card = cx(
  glass,
  "relative flex h-[100px] min-w-0 items-center gap-3.5 rounded-[28px] p-5",
  "min-[1500px]:h-[108px] max-[800px]:h-[92px] max-[800px]:gap-2 max-[800px]:p-3.5",
);
const iconBox =
  "grid h-10 w-10 shrink-0 place-items-center rounded-[13px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_4px_10px_-4px_rgba(0,0,0,0.3)] max-[800px]:h-8 max-[800px]:w-8 max-[800px]:rounded-[10px]";
const label = "text-[11px] font-medium text-label-2";
const value =
  "flex items-baseline text-[30px] font-bold leading-[1.3] tracking-[-0.04em] text-ink max-[800px]:text-[24px]";
const valueNote =
  "ml-2.5 text-[10px] font-normal tracking-normal text-label-2 max-[800px]:hidden";

export default function SummaryCards({ habitsCount, total, percent, perfectDays }: Props) {
  return (
    <section
      className="mb-5 grid grid-cols-4 gap-3.5 max-[640px]:grid-cols-2 max-[800px]:gap-2.5"
      aria-label="Сводка за месяц"
    >
      <article className={card}>
        <div className={cx(iconBox, "bg-linear-to-br from-[#5fe07f] to-ios-green")}>
          <Icon name="calendar" />
        </div>
        <div>
          <span className={label}>Привычки</span>
          <div className={value}>
            {habitsCount}
            <span className={valueNote}>каждый день</span>
          </div>
        </div>
        <span className="absolute right-5 top-[34px] flex gap-[3px] max-[1150px]:hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <i
              key={i}
              className={cx("block h-1.5 w-1.5 rounded-full", i < 3 ? "bg-ios-green" : "bg-ios-green/25")}
            />
          ))}
        </span>
      </article>

      <article className={card}>
        <div className={cx(iconBox, "bg-linear-to-br from-[#4fa8ff] to-ios-blue")}>
          <Icon name="check" />
        </div>
        <div>
          <span className={label}>Выполнено</span>
          <div className={value}>
            {total}
            <span className={valueNote}>за месяц</span>
          </div>
        </div>
        <div className="absolute right-5 top-[30px] flex h-[34px] items-end gap-[3px] max-[1150px]:hidden">
          {[30, 55, 40, 70, 58, 90, 74].map((h, i) => (
            <i
              key={i}
              className="block w-1 rounded-full bg-linear-to-t from-ios-blue/60 to-ios-blue/25"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </article>

      <article className={card}>
        <div className={cx(iconBox, "bg-linear-to-br from-[#5fe07f] to-ios-green")}>
          <Icon name="trend" />
        </div>
        <div>
          <span className={label}>Прогресс</span>
          <div className={value}>
            {percent}
            <small className="ml-0.5 text-[17px] font-semibold max-[800px]:text-[13px]">%</small>
            <span className={cx(valueNote, "max-[640px]:hidden")}>за прошедшие дни</span>
          </div>
        </div>
        <div
          className="absolute right-5 top-[27px] h-[34px] rounded-full p-[5px] max-[1150px]:hidden"
          style={
            {
              width: 34,
              background: `conic-gradient(#34c759 ${percent}%, rgba(52,199,89,0.18) 0)`,
            } as CSSProperties
          }
        >
          <span className="block h-full w-full rounded-full bg-g3" />
        </div>
      </article>

      <article className={card}>
        <div className={cx(iconBox, "bg-linear-to-br from-[#4fa8ff] to-ios-blue")}>
          <Icon name="spark" />
        </div>
        <div>
          <span className={label}>Идеальные дни</span>
          <div className={value}>
            {perfectDays}
            <span className={valueNote}>все привычки</span>
          </div>
        </div>
        <Icon name="spark" size={30} className="absolute right-5 top-7 text-ios-blue/35 max-[1150px]:hidden" />
      </article>
    </section>
  );
}
