"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cx, glassStrong } from "@/lib/ui";

type Props = {
  open: boolean;
  onClose: () => void;
  anchor: RefObject<HTMLElement | null>;
  title?: string;
  /** Kompyuterda oynacha kengligi (standart — tugma kengligi) */
  width?: number;
  children: ReactNode;
};

const MOBILE = "(max-width: 640px)";

/**
 * iOS uslubidagi qalqib chiqadigan oyna: telefonda pastdan chiqadigan varaq (sheet),
 * kompyuterda tugma tagidagi shisha oynacha. Task tahrirlagichi ichida ochilsa, u yopilib ketmasligi uchun data-task-pop belgisi bor.
 */
export default function IOSPopup({ open, onClose, anchor, title, width, children }: Props) {
  const [mobile, setMobile] = useState(false);
  const [style, setStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    const mq = window.matchMedia(MOBILE);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    if (!open || mobile) return;
    const el = anchor.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const w = Math.min(width ?? Math.max(r.width, 220), window.innerWidth - 16);
    const left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
    const below = window.innerHeight - r.bottom - 16;
    const above = r.top - 16;
    if (below >= 220 || below >= above) {
      setStyle({ top: r.bottom + 8, left, width: w, maxHeight: Math.max(below, 180) });
    } else {
      setStyle({ bottom: window.innerHeight - r.top + 8, left, width: w, maxHeight: Math.max(above, 180) });
    }
  }, [open, mobile, anchor, width]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation(); // ichidagi modal ham yopilib ketmasin
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div data-task-pop className="fixed inset-0 z-[100]" role="presentation">
      <div
        className={cx("absolute inset-0", mobile && "bg-black/30 backdrop-blur-[2px]")}
        onClick={onClose}
        aria-hidden="true"
      />
      {mobile ? (
        <div className="absolute inset-x-0 bottom-0 p-3 pb-[max(env(safe-area-inset-bottom,0px),12px)]">
          <div className={cx(glassStrong, "mx-auto max-w-[420px] animate-appear overflow-hidden rounded-[28px]")} role="dialog" aria-label={title}>
            {title && (
              <div className="flex items-center justify-between px-5 pb-1 pt-4">
                <span className="text-[13px] font-semibold text-label-2">{title}</span>
                <button type="button" onClick={onClose} className="text-[15px] font-semibold text-ios-blue active:opacity-60">
                  Готово
                </button>
              </div>
            )}
            <div className="max-h-[60dvh] overflow-y-auto overscroll-contain">{children}</div>
          </div>
        </div>
      ) : (
        <div
          className={cx(glassStrong, "absolute animate-appear overflow-y-auto overscroll-contain rounded-[22px]")}
          style={style}
          role="dialog"
          aria-label={title}
        >
          {children}
        </div>
      )}
    </div>,
    document.body,
  );
}
