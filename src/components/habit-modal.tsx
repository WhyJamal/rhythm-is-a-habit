"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Icon from "@/components/icon";
import ReminderFields, { type RemindValue } from "@/components/reminder-fields";
import Spinner from "@/components/spinner";
import { HABIT_COLORS, type HabitColor, type HabitDTO, type HabitValues, type IconName } from "@/lib/types";
import { btnPrimary, btnSecondary, cx, field, glassStrong, habitPalette, tap } from "@/lib/ui";

const iconChoices: { icon: IconName; label: string }[] = [
  { icon: "sun", label: "Солнце" },
  { icon: "water", label: "Вода" },
  { icon: "book", label: "Книга" },
  { icon: "move", label: "Спорт" },
  { icon: "leaf", label: "Лист" },
  { icon: "moon", label: "Луна" },
];

type Values = HabitValues;

type Props = {
  habit?: HabitDTO | null;
  onClose: () => void;
  onSave: (values: Values) => Promise<void>;
  onDelete?: () => Promise<void>;
};

export default function HabitModal({ habit, onClose, onSave, onDelete }: Props) {
  const editing = !!habit;
  const dialog = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(habit?.title ?? "");
  const [goal, setGoal] = useState(habit?.goal ?? "");
  const [icon, setIcon] = useState<IconName>(habit?.icon ?? "sun");
  const [color, setColor] = useState<HabitColor>(habit?.color ?? "green");
  const [remind, setRemind] = useState<RemindValue>({
    time: habit?.remindTime ?? null,
    lead: habit?.remindLead ?? 0,
    anchor: habit?.remindAnchor ?? null,
    offset: habit?.remindOffset ?? 0,
  });
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const elements = dialog.current?.querySelectorAll<HTMLElement>("button, input");
        if (!elements?.length) return;
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || busy) return;
    setBusy(true);
    try {
      await onSave({
        title,
        goal,
        icon,
        color,
        remindTime: remind.time,
        remindLead: remind.lead,
        remindAnchor: remind.anchor,
        remindOffset: remind.offset,
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!onDelete || busy) return;
    setBusy(true);
    try {
      await onDelete();
    } finally {
      setBusy(false);
    }
  };

  const label = "mt-[18px] block text-[12px] font-medium text-label-2";

  return (
    <div
      className="fixed inset-0 z-50 flex animate-appear items-center justify-center bg-black/25 p-[22px] backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialog}
        className={cx(
          glassStrong,
          "max-h-[90dvh] w-[400px] overflow-y-auto rounded-[40px] p-7",
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 id="modal-title" className="text-[22px] font-bold tracking-[-0.04em]">
            {editing ? "Изменить привычку" : "Новая привычка"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className={cx(tap, "grid h-[30px] w-[30px] place-items-center rounded-full bg-fill text-label-2 hover:bg-g3 active:scale-90")}
          >
            <Icon name="close" size={15} />
          </button>
        </div>
        <form onSubmit={submit}>
          <label className={cx(label, "mt-0")}>
            Название
            <input
              autoFocus
              required
              className={cx(field, "mt-1.5")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={40}
              placeholder="Например, утренняя зарядка"
            />
          </label>
          <label className={label}>
            Цель
            <input
              className={cx(field, "mt-1.5")}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              maxLength={35}
              placeholder="10 минут в день"
            />
          </label>
          <div className={label}>Значок</div>
          <div className="mt-2 flex gap-2">
            {iconChoices.map((c) => (
              <button
                type="button"
                key={c.icon}
                onClick={() => setIcon(c.icon)}
                aria-label={c.label}
                aria-pressed={icon === c.icon}
                className={cx(
                  tap,
                  "grid h-11 flex-1 place-items-center rounded-[14px] border active:scale-90",
                  icon === c.icon
                    ? "border-ios-blue bg-ios-blue/10 text-ios-blue"
                    : "border-edge-2 bg-g1 text-label-2 hover:bg-g3",
                )}
              >
                <Icon name={c.icon} size={21} />
              </button>
            ))}
          </div>
          <div className={label}>Цвет</div>
          <div className="flex gap-3 py-2.5">
            {HABIT_COLORS.map((value) => {
              const { name, swatch: cls } = habitPalette[value];
              return (
              <button
                type="button"
                key={value}
                onClick={() => setColor(value)}
                aria-label={name}
                aria-pressed={color === value}
                className={cx(
                  tap,
                  "grid h-8 w-8 place-items-center rounded-full border-2 border-white text-white shadow-[0_3px_8px_-2px_rgba(0,0,0,0.3)] active:scale-90",
                  cls,
                  color === value && "outline-2 outline-offset-2",
                )}
              >
                {color === value && <Icon name="check" size={17} />}
              </button>
              );
            })}
          </div>
          <ReminderFields value={remind} onChange={setRemind} />
          <button className={cx(btnPrimary, "mt-5 w-full py-3.5 text-[15px]")} type="submit" disabled={busy || !title.trim()}>
            {busy && !confirmDelete ? <Spinner size={16} /> : <Icon name={editing ? "check" : "plus"} size={16} />}
            {editing ? "Сохранить" : "Добавить"}
          </button>
          {editing && onDelete && (
            <div className="mt-3">
              {confirmDelete ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={cx(btnSecondary, "flex-1 py-3")}
                    onClick={() => setConfirmDelete(false)}
                    disabled={busy}
                  >
                    Отмена
                  </button>
                  <button
                    type="button"
                    onClick={remove}
                    disabled={busy}
                    className={cx(
                      tap,
                      "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ios-red py-3 text-[13px] font-semibold text-white active:scale-95",
                    )}
                  >
                    {busy ? <Spinner size={15} /> : <Icon name="trash" size={15} />}
                    Удалить навсегда
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className={cx(btnSecondary, "w-full py-3 text-ios-red")}
                >
                  <Icon name="trash" size={15} />
                  Удалить привычку
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
