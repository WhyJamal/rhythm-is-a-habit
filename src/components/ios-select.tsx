"use client";

import { useRef, useState } from "react";
import Icon from "@/components/icon";
import IOSPopup from "@/components/ios-popup";
import { cx, tap } from "@/lib/ui";

export type IOSOption<T extends string = string> = { value: T; label: string; group?: string };

type Props<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: IOSOption<T>[];
  /** Oynacha sarlavhasi (telefonda varaq tepasida ko'rinadi) */
  title?: string;
  ariaLabel?: string;
  className?: string;
};

/** Brauzerning oddiy <select> o'rniga iOS uslubidagi tanlov: tugma + shisha oynacha/varaq. */
export default function IOSSelect<T extends string>({ value, onChange, options, title, ariaLabel, className }: Props<T>) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const current = options.find((o) => o.value === value);

  let lastGroup: string | undefined;

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={cx(
          tap,
          "flex w-full items-center justify-between gap-2 rounded-[14px] border border-edge-2 bg-g1 px-3.5 py-2.5 text-left text-[14px] font-medium text-ink shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] active:scale-[0.99]",
          open && "border-ios-blue/60 ring-4 ring-ios-blue/15",
          className,
        )}
      >
        <span className="truncate">{current?.label ?? "—"}</span>
        <svg width="12" height="16" viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-label-3" aria-hidden="true">
          <path d="m3 6 3-3 3 3" />
          <path d="m3 10 3 3 3-3" />
        </svg>
      </button>

      <IOSPopup open={open} onClose={() => setOpen(false)} anchor={btn} title={title ?? ariaLabel}>
        <ul role="listbox" aria-label={title ?? ariaLabel} className="py-1.5">
          {options.map((o) => {
            const header = o.group && o.group !== lastGroup ? o.group : null;
            lastGroup = o.group;
            const selected = o.value === value;
            return (
              <li key={o.value} role="presentation">
                {header && (
                  <div className="px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.04em] text-label-3">{header}</div>
                )}
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={cx(
                    tap,
                    "flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[15px] active:bg-ios-blue/10",
                    selected ? "font-semibold text-ios-blue" : "text-ink",
                  )}
                >
                  <span className="truncate">{o.label}</span>
                  {selected && <Icon name="check" size={16} className="shrink-0 stroke-[3]" />}
                </button>
              </li>
            );
          })}
        </ul>
      </IOSPopup>
    </>
  );
}
