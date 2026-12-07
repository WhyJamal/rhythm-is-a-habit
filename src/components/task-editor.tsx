"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/icon";
import ReminderFields, { type RemindValue } from "@/components/reminder-fields";
import { fromISO, pad, toISO } from "@/lib/dates";
import { addDaysISO, formatDue, isOverdue, todayISO } from "@/lib/due";
import { anchorLabel } from "@/lib/solar";
import type { TaskDTO, TaskPatch } from "@/lib/types";
import { btnPrimary, btnSecondary, cx, glassStrong, tap } from "@/lib/ui";

type Patch = TaskPatch;

type Props = {
  task: TaskDTO;
  expanded?: boolean;
  onSave: (patch: Patch) => void;
  onDelete: () => void;
  onClose: () => void;
};

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const POP_W = 272;
const POP_H = 352;

const monthLabel = (d: Date) => {
  const s = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/\s?г\.$/, "");
};

/** Vazifani o'z joyida tahrirlash (modalsiz, ko'tarilmaydi). Sana dropdowni orqasiga fon qo'yiladi. */
export default function TaskEditor({ task, expanded, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState(task.title);
  const [due, setDue] = useState<string | null>(task.dueDate);
  const [priority, setPriority] = useState(task.priority);
  const [remind, setRemind] = useState<RemindValue>({
    time: task.remindTime,
    lead: task.remindLead,
    anchor: task.remindAnchor,
    offset: task.remindOffset,
  });
  const remindOn = remind.time !== null || remind.anchor !== null;
  const [remindOpen, setRemindOpen] = useState(task.remindTime !== null || task.remindAnchor !== null);
  const [pop, setPop] = useState<{ left: number; top?: number; bottom?: number } | null>(null);
  const [view, setView] = useState(() => {
    const d = task.dueDate ? fromISO(task.dueDate) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const clean = title.trim();
  const remindDirty =
    remind.time !== task.remindTime ||
    remind.anchor !== task.remindAnchor ||
    (remindOn && (remind.lead !== task.remindLead || remind.offset !== task.remindOffset));
  const dirty = clean !== task.title || due !== task.dueDate || priority !== task.priority || remindDirty;

  const save = () => {
    if (!clean) return;
    if (dirty) {
      const patch: Patch = {};
      if (clean !== task.title) patch.title = clean;
      if (due !== task.dueDate) patch.dueDate = due;
      if (priority !== task.priority) patch.priority = priority;
      if (remindDirty) {
        patch.remindTime = remind.time;
        patch.remindLead = remindOn ? remind.lead : 0;
        patch.remindAnchor = remind.anchor;
        patch.remindOffset = remind.anchor ? remind.offset : 0;
      }
      onSave(patch);
    }
    onClose();
  };

  // Ref orqali eng so'nggi save() ni ishlatamiz (tashqariga bosish uchun)
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
    rootRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });

    // Tahrirlash bloki va sana oynasidan tashqariga bosish — saqlab yopish
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("[data-task-editor],[data-task-pop]")) return;
      saveRef.current();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, []);

  const openPop = () => {
    if (pop) return setPop(null);
    const r = chipRef.current?.getBoundingClientRect();
    if (!r) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const left = Math.min(Math.max(r.left, 12), vw - POP_W - 12);
    const flip = vh - r.bottom < POP_H + 16 && r.top > vh - r.bottom;
    setPop(flip ? { left, bottom: vh - r.top + 8 } : { left, top: r.bottom + 8 });
  };

  const pick = (iso: string | null) => {
    setDue(iso);
    if (iso) {
      const d = fromISO(iso);
      setView(new Date(d.getFullYear(), d.getMonth(), 1));
    }
    setPop(null);
  };

  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => new Date(view.getFullYear(), view.getMonth(), 1 - offset + i));
  const today = todayISO();
  const quick: [string, string][] = [
    ["Сегодня", today],
    ["Завтра", addDaysISO(1)],
    ["Через неделю", addDaysISO(7)],
  ];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      if (pop) setPop(null);
      else onClose();
    } else if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") {
      e.preventDefault();
      save();
    }
  };

  return (
    <div
      ref={rootRef}
      data-task-editor
      onKeyDown={onKey}
      className="my-1.5 animate-appear rounded-[16px] border border-ios-blue/35 bg-g1 p-2.5 shadow-[0_0_0_4px_rgba(0,122,255,0.12)]"
    >
      <input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={100}
        aria-label="Название задачи"
        placeholder="Название задачи"
        className={cx(
          "w-full bg-transparent px-1.5 py-1.5 font-medium text-ink outline-none placeholder:text-label-3",
          expanded ? "text-[15px]" : "text-[13px]",
        )}
      />

      <div className="mt-1 flex flex-wrap items-center gap-1.5 px-0.5">
        <button
          ref={chipRef}
          type="button"
          onClick={openPop}
          aria-expanded={!!pop}
          className={cx(
            tap,
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium active:scale-95",
            due
              ? isOverdue(due)
                ? "bg-ios-red/15 text-ios-red"
                : "bg-ios-blue/15 text-ios-blue"
              : "bg-fill text-label-2 hover:text-ink",
          )}
        >
          <Icon name="calendar" size={12} />
          {due ? formatDue(due) : "Срок"}
        </button>

        <button
          type="button"
          onClick={() => setPriority((v) => !v)}
          aria-pressed={priority}
          className={cx(
            tap,
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium active:scale-95",
            priority ? "bg-ios-orange/15 text-ios-orange" : "bg-fill text-label-2 hover:text-ink",
          )}
        >
          <span
            className={cx(
              "block h-2 w-2 rounded-full",
              priority ? "bg-ios-orange shadow-[0_0_0_3px_rgba(255,149,0,0.2)]" : "bg-label-3",
            )}
          />
          Важная
        </button>

        <button
          type="button"
          onClick={() => setRemindOpen((v) => !v)}
          aria-expanded={remindOpen}
          className={cx(
            tap,
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium active:scale-95",
            remindOn ? "bg-ios-green/15 text-ios-greentext" : "bg-fill text-label-2 hover:text-ink",
          )}
        >
          <Icon name="bell" size={12} />
          {remind.anchor ? anchorLabel(remind.anchor) : (remind.time ?? "Напомнить")}
        </button>

        <span className="flex-1" />

        <button
          type="button"
          onClick={() => {
            onDelete();
            onClose();
          }}
          aria-label="Удалить задачу"
          title="Удалить"
          className={cx(tap, "grid h-7 w-7 place-items-center rounded-full text-label-2 hover:bg-ios-red/15 hover:text-ios-red active:scale-90")}
        >
          <Icon name="trash" size={14} />
        </button>
        <button type="button" onClick={onClose} className={cx(btnSecondary, "px-3 py-1 text-[12px]")}>
          Отмена
        </button>
        <button type="button" onClick={save} disabled={!clean} className={cx(btnPrimary, "px-3 py-1 text-[12px]")}>
          Готово
        </button>
      </div>

      {remindOpen && (
        <ReminderFields
          compact
          needsDate
          value={remind}
          onChange={(v) => {
            setRemind(v);
            if ((v.time || v.anchor) && !due) setDue(todayISO());
          }}
        />
      )}

      {pop &&
        createPortal(
          <div data-task-pop className="fixed inset-0 z-[80]" onKeyDown={onKey}>
            {/* Sana oynasi orqasidagi fon */}
            <div
              className="absolute inset-0 animate-appear bg-black/30 backdrop-blur-[4px] dark:bg-black/55"
              onClick={() => setPop(null)}
              aria-hidden
            />
            <div
              className={cx(glassStrong, "absolute animate-appear rounded-[18px] p-3")}
              style={{ left: pop.left, top: pop.top, bottom: pop.bottom, width: POP_W }}
            >
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {quick.map(([label, iso]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => pick(iso)}
                    className={cx(
                      tap,
                      "rounded-full px-2.5 py-1 text-[11px] font-medium active:scale-95",
                      due === iso ? "bg-ios-blue text-white" : "bg-fill text-label-2 hover:text-ink",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mb-1 flex items-center justify-between px-1">
                <b className="text-[13px] font-semibold tracking-[-0.01em]">{monthLabel(view)}</b>
                <span className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
                    aria-label="Предыдущий месяц"
                    className={cx(tap, "grid h-7 w-7 place-items-center rounded-full text-ios-blue hover:bg-fill active:scale-90")}
                  >
                    <Icon name="chevron" size={14} className="rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
                    aria-label="Следующий месяц"
                    className={cx(tap, "grid h-7 w-7 place-items-center rounded-full text-ios-blue hover:bg-fill active:scale-90")}
                  >
                    <Icon name="chevron" size={14} />
                  </button>
                </span>
              </div>

              <div className="grid grid-cols-7 text-center">
                {WEEKDAYS.map((w) => (
                  <span key={w} className="py-1 text-[10px] font-medium text-label-3">
                    {w}
                  </span>
                ))}
                {cells.map((d) => {
                  const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
                  const inMonth = d.getMonth() === view.getMonth();
                  const selected = iso === due;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => pick(toISO(d))}
                      aria-label={formatDue(iso)}
                      aria-pressed={selected}
                      className={cx(
                        tap,
                        "mx-auto my-px grid h-8 w-8 place-items-center rounded-full text-[13px] active:scale-90",
                        selected
                          ? "bg-ios-blue font-semibold text-white shadow-[0_3px_8px_-2px_rgba(0,122,255,0.6)]"
                          : iso === today
                            ? "font-semibold text-ios-red hover:bg-fill"
                            : inMonth
                              ? "text-ink hover:bg-fill"
                              : "text-label-3 hover:bg-fill",
                      )}
                    >
                      {d.getDate()}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-sep-2 pt-2 text-[12px] font-medium">
                <button
                  type="button"
                  onClick={() => pick(null)}
                  disabled={!due}
                  className={cx(tap, "rounded-full px-2 py-1 text-ios-red hover:bg-fill")}
                >
                  Убрать срок
                </button>
                <button
                  type="button"
                  onClick={() => pick(today)}
                  className={cx(tap, "rounded-full px-2 py-1 text-ios-blue hover:bg-fill")}
                >
                  Сегодня
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}