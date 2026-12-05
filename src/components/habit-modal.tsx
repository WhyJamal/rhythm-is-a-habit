"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Icon from "@/components/icon";
import type { HabitColor, IconName } from "@/lib/types";
import { btnPrimary, cx, field, glassStrong, tap } from "@/lib/ui";

const iconChoices: { icon: IconName; label: string }[] = [
  { icon: "sun", label: "Солнце" },
  { icon: "water", label: "Вода" },
  { icon: "book", label: "Книга" },
  { icon: "move", label: "Спорт" },
  { icon: "leaf", label: "Лист" },
  { icon: "moon", label: "Луна" },
];

type Props = {
  onClose: () => void;
  onCreate: (values: { title: string; goal: string; icon: IconName; color: HabitColor }) => Promise<void>;
};

export default function HabitModal({ onClose, onCreate }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [icon, setIcon] = useState<IconName>("sun");
  const [color, setColor] = useState<HabitColor>("green");
  const [busy, setBusy] = useState(false);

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
      await onCreate({ title, goal, icon, color });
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
            Новая привычка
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
            {(
              [
                ["green", "Зелёный", "bg-ios-green outline-ios-green"],
                ["blue", "Синий", "bg-ios-blue outline-ios-blue"],
              ] as const
            ).map(([value, name, cls]) => (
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
            ))}
          </div>
          <button className={cx(btnPrimary, "mt-5 w-full py-3.5 text-[15px]")} type="submit" disabled={busy || !title.trim()}>
            <Icon name="plus" size={16} />
            Добавить
          </button>
        </form>
      </div>
    </div>
  );
}
