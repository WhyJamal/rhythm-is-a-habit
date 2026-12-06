"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/icon";
import { cx, tap } from "@/lib/ui";

const OPTIONS = [
  { id: "classic", name: "Классика", hint: "Цветные переливы" },
  { id: "simple", name: "Простой", hint: "Ровный серый" },
  { id: "plain", name: "Чистый", hint: "Белый и чёрный" },
  { id: "carbon", name: "Карбон", hint: "Глянцевые панели" },
  { id: "halo", name: "Гало", hint: "Блеск и свечение" },
  { id: "gold", name: "Золото", hint: "Чёрное и золото" },
] as const;

type BgId = (typeof OPTIONS)[number]["id"];

/** Orqa fonni tanlash. Tanlov shu qurilmada (localStorage) saqlanadi, standart — «Классика». */
export default function BackgroundPicker() {
  const [value, setValue] = useState<BgId>("classic");

  useEffect(() => {
    const cur = document.documentElement.dataset.bg;
    if (cur === "simple" || cur === "plain" || cur === "carbon" || cur === "halo" || cur === "gold") setValue(cur);
  }, []);

  const choose = (id: BgId) => {
    setValue(id);
    document.documentElement.dataset.bg = id;
    try {
      localStorage.setItem("bg", id);
    } catch {}
  };

  return (
    <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3" role="radiogroup" aria-label="Фон">
      {OPTIONS.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => choose(o.id)}
            className={cx(tap, "text-left active:scale-95")}
          >
            <span
              className={cx(
                "relative block h-[68px] overflow-hidden rounded-[16px] border",
                active ? "border-ios-blue ring-2 ring-ios-blue/40" : "border-sep",
              )}
              style={{ background: o.id === "carbon" ? "var(--bgv-carbon-page)" : o.id === "halo" || o.id === "gold" ? `var(--bgv-${o.id}-page)` : `var(--bgv-${o.id})` }}
            >
              <span
                className={cx(
                  "absolute inset-x-2.5 bottom-2.5 h-5 rounded-[8px] border",
                  o.id === "carbon"
                    ? "border-white/30"
                    : o.id === "halo" || o.id === "gold"
                      ? "border-transparent"
                    : "border-white/60 bg-white/55 backdrop-blur-md dark:border-white/15 dark:bg-white/10",
                )}
                style={o.id === "carbon" ? { background: "var(--bgv-carbon)" } : o.id === "halo" || o.id === "gold" ? { background: `var(--bgv-${o.id}-panel)` } : undefined}
              />
              {active && (
                <span className="absolute right-1.5 top-1.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-ios-blue text-white">
                  <Icon name="check" size={11} className="stroke-[3]" />
                </span>
              )}
            </span>
            <b className="mt-1.5 block text-[12px] font-semibold">{o.name}</b>
            <small className="block text-[10px] text-label-2">{o.hint}</small>
          </button>
        );
      })}
    </div>
  );
}