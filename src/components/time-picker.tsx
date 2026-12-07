"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import IOSPopup from "@/components/ios-popup";
import { cx, tap } from "@/lib/ui";

const ROW = 38; // bitta qator balandligi (px)
const VISIBLE = 5; // ko'rinadigan qatorlar soni
const pad = (n: number) => String(n).padStart(2, "0");

function Wheel({ count, value, onChange, label }: { count: number; value: number; onChange: (n: number) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const programmatic = useRef(false);

  // Ochilganda tanlangan qiymatga suriladi
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    programmatic.current = true;
    el.scrollTop = value * ROW;
    const t = setTimeout(() => (programmatic.current = false), 60);
    return () => clearTimeout(t);
    // faqat birinchi chizilganda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const idx = Math.min(count - 1, Math.max(0, Math.round(el.scrollTop / ROW)));
    setActive(idx);
    if (programmatic.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(idx), 90);
  }, [count, onChange]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div
      ref={ref}
      onScroll={onScroll}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") onChange(Math.min(count - 1, value + 1));
        if (e.key === "ArrowUp") onChange(Math.max(0, value - 1));
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          ref.current?.scrollTo({ top: (e.key === "ArrowDown" ? Math.min(count - 1, value + 1) : Math.max(0, value - 1)) * ROW, behavior: "smooth" });
        }
      }}
      className="no-scrollbar relative h-full flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain outline-none"
      style={{
        paddingBlock: ((VISIBLE - 1) / 2) * ROW,
        maskImage: "linear-gradient(to bottom, transparent, #000 32%, #000 68%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 32%, #000 68%, transparent)",
      }}
    >
      {Array.from({ length: count }, (_, i) => {
        const d = Math.abs(i - active);
        return (
          <div
            key={i}
            role="option"
            aria-selected={i === value}
            onClick={() => {
              onChange(i);
              ref.current?.scrollTo({ top: i * ROW, behavior: "smooth" });
            }}
            className={cx(
              "flex snap-center items-center justify-center tabular-nums transition-[font-size,color] duration-100",
              d === 0 ? "text-[22px] font-semibold text-ink" : d === 1 ? "text-[18px] text-label-2" : "text-[15px] text-label-3",
            )}
            style={{ height: ROW }}
          >
            {pad(i)}
          </div>
        );
      })}
    </div>
  );
}

type Props = { value: string; onChange: (time: string) => void; ariaLabel?: string };

/** iOS uslubidagi vaqt tanlash: soat va daqiqa g'ildiraklari (brauzerning oddiy <input type=time> o'rniga). */
export default function TimePicker({ value, onChange, ariaLabel = "Время" }: Props) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const [h, m] = value.split(":").map(Number);
  const hh = Number.isFinite(h) ? h : 9;
  const mm = Number.isFinite(m) ? m : 0;

  const setH = (n: number) => onChange(`${pad(n)}:${pad(mm)}`);
  const setM = (n: number) => onChange(`${pad(hh)}:${pad(n)}`);

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${value}`}
        className={cx(
          tap,
          "rounded-[14px] border border-edge-2 bg-g1 px-4 py-2 text-[17px] font-semibold tabular-nums tracking-[-0.01em] text-ios-blue shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] active:scale-95",
          open && "border-ios-blue/60 ring-4 ring-ios-blue/15",
        )}
      >
        {pad(hh)}:{pad(mm)}
      </button>

      <IOSPopup open={open} onClose={() => setOpen(false)} anchor={btn} title={ariaLabel} width={236}>
        <div className="relative px-3 py-2">
          <div
            className="pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2 rounded-[12px] bg-fill"
            style={{ height: ROW }}
            aria-hidden="true"
          />
          <div className="relative flex items-stretch" style={{ height: ROW * VISIBLE }}>
            <Wheel count={24} value={hh} onChange={setH} label="Часы" />
            <span className="grid w-3 place-items-center pb-0.5 text-[22px] font-semibold text-ink" aria-hidden="true">
              :
            </span>
            <Wheel count={60} value={mm} onChange={setM} label="Минуты" />
          </div>
        </div>
        <div className="hidden px-3 pb-3 min-[641px]:block">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className={cx(tap, "w-full rounded-full bg-ios-blue py-2 text-[14px] font-semibold text-white active:scale-95")}
          >
            Готово
          </button>
        </div>
      </IOSPopup>
    </>
  );
}
