"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/icon";
import { cx, tap } from "@/lib/ui";

type Theme = "light" | "dark" | "system";

function apply(theme: Theme) {
  const dark =
    theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") setTheme(saved);
  }, []);

  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const choose = (next: Theme) => {
    setTheme(next);
    if (next === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", next);
    apply(next);
  };

  const options: { value: Theme; label: string; icon?: "sun" | "moon" }[] = [
    { value: "light", label: "Светлая", icon: "sun" },
    { value: "dark", label: "Тёмная", icon: "moon" },
    { value: "system", label: "Авто" },
  ];

  return (
    <div className="flex gap-0.5 rounded-[14px] bg-fill p-[3px]" role="radiogroup" aria-label="Тема">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={theme === o.value}
          onClick={() => choose(o.value)}
          className={cx(
            tap,
            "flex flex-1 items-center justify-center gap-1 rounded-[11px] py-1.5 text-[11px] font-semibold",
            theme === o.value
              ? "bg-g3 text-ink shadow-[0_2px_6px_-1px_rgba(0,0,0,0.25)]"
              : "text-label-2 hover:text-ink",
          )}
        >
          {o.icon && <Icon name={o.icon} size={13} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Topbarda doim ko'rinib turadigan yorug'/qorong'i tugmasi */
export function ThemeButton({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    localStorage.setItem("theme", next ? "dark" : "light");
    apply(next ? "dark" : "light");
    setDark(next);
  };

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Включить светлую тему" : "Включить тёмную тему"}
      title={dark ? "Светлая тема" : "Тёмная тема"}
      className={cx(
        tap,
        "grid h-9 w-9 place-items-center rounded-full bg-g1 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_2px_8px_-3px_rgba(0,0,0,0.2)] hover:bg-g3 active:scale-90",
        className,
      )}
    >
      {dark !== null && <Icon name={dark ? "sun" : "moon"} size={17} />}
    </button>
  );
}
