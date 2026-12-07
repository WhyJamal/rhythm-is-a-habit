"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/icon";
import ThemeToggle from "@/components/theme-toggle";
import { cx, glassStrong, tap } from "@/lib/ui";

export default function UserMenu({ name, email }: { name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cx(
          tap,
          "flex items-center gap-2 rounded-full bg-g1 py-1 pl-1 pr-3 text-[12px] font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_-3px_rgba(0,0,0,0.15)] hover:bg-g3 active:scale-95",
          "max-[800px]:pr-1",
        )}
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-linear-to-br from-ios-green to-ios-blue text-[13px] font-bold text-white">
          {initial}
        </span>
        <span className="max-w-[120px] truncate max-[800px]:hidden">{name}</span>
      </button>

      {open && (
        <div
          role="menu"
          className={cx(
            glassStrong,
            "absolute right-0 top-[calc(100%+10px)] z-30 w-[260px] animate-appear rounded-[28px] p-2",
          )}
        >
          <div className="px-3 pb-2.5 pt-2">
            <div className="truncate text-[14px] font-semibold">{name}</div>
            <div className="truncate text-[12px] text-label-2">{email}</div>
          </div>
          <div className="mx-2 border-t border-sep" />
          <div className="px-2 py-2.5">
            <ThemeToggle />
          </div>
          <div className="mx-2 border-t border-sep" />
          <Link
            href="/profile"
            role="menuitem"
            className={cx(tap, "mt-1.5 flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-[13px] font-medium hover:bg-ios-blue/10")}
          >
            <Icon name="user" size={16} className="text-ios-blue" />
            Кабинет
          </Link>
          <Link
            href="/settings"
            role="menuitem"
            className={cx(tap, "flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-[13px] font-medium hover:bg-ios-blue/10")}
          >
            <Icon name="bell" size={16} className="text-ios-blue" />
            Настройки
          </Link>
          <button
            role="menuitem"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className={cx(tap, "flex w-full items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-left text-[13px] font-medium text-ios-red hover:bg-ios-red/10")}
          >
            <Icon name="logout" size={16} />
            Выйти
          </button>
        </div>
      )}
    </div>
  );
}
