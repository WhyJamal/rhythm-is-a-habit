"use client";

import { useEffect, useState, type FormEvent } from "react";
import Icon from "@/components/icon";
import TaskEditor from "@/components/task-editor";
import { formatDue, isOverdue } from "@/lib/due";
import type { TaskDTO } from "@/lib/types";
import { cx, glass, tap } from "@/lib/ui";

type Filter = "Все" | "Активные" | "Готово";

type Props = {
  tasks: TaskDTO[];
  expanded: boolean;
  onAdd: (title: string) => Promise<void>;
  onToggle: (id: string) => void;
  onPriority: (id: string) => void;
  onEdit: (id: string, patch: Partial<Pick<TaskDTO, "title" | "priority" | "dueDate">>) => void;
  onDelete: (id: string) => void;
  onEditingChange?: (editing: boolean) => void;
};

export default function TasksPanel({ tasks, expanded, onAdd, onToggle, onPriority, onEdit, onDelete, onEditingChange }: Props) {
  const [filter, setFilter] = useState<Filter>("Все");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = editingId !== null && tasks.some((t) => t.id === editingId);

  useEffect(() => {
    onEditingChange?.(editing);
    return () => onEditingChange?.(false);
  }, [editing, onEditingChange]);

  // Tahrirlash paytida qolgan hamma narsa xiralashadi
  const dim = editing ? "pointer-events-none opacity-40 transition-opacity" : "transition-opacity";

  const completed = tasks.filter((t) => t.done).length;
  const visible = tasks.filter((t) => filter === "Все" || (filter === "Активные" ? !t.done : t.done));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const title = input.trim();
    if (!title || busy) return;
    setBusy(true);
    try {
      await onAdd(title);
      setInput("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={cx(glass, "min-w-0 overflow-hidden rounded-[32px]", editing && "relative z-50")}>
      <div className={cx("flex items-center justify-between gap-3 px-5 pb-3 pt-5 max-[520px]:px-4", dim)}>
        <div className="flex min-w-0 items-center gap-2">
          <Icon name="list" size={17} className="text-ios-blue" />
          <h2 className="whitespace-nowrap text-[15px] font-bold tracking-[-0.02em]">Задачи</h2>
          <span className="ml-0.5 whitespace-nowrap rounded-full bg-fill px-2 py-0.5 text-[10px] font-medium leading-[1.3] text-label-2">
            {tasks.length - completed}
          </span>
        </div>
        <span className="flex items-center gap-[3px] text-[13px] font-semibold text-ios-green">
          {completed}
          <span className="text-[11px] font-normal text-label-3"> / {tasks.length}</span>
          <Icon name="check" size={13} className="ml-0.5" />
        </span>
      </div>

      <div className={cx("flex items-center gap-1 px-5 pb-2.5 max-[520px]:px-4", dim)}>
        {(["Все", "Активные", "Готово"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cx(
              tap,
              "rounded-full px-3 py-1 text-[11px] font-medium",
              f === filter ? "bg-ios-blue text-white shadow-[0_3px_8px_-3px_rgba(0,122,255,0.6)]" : "text-label-2 hover:bg-fill",
            )}
          >
            {f}
          </button>
        ))}
        <div className="ml-auto h-1 w-14 overflow-hidden rounded-full bg-fill">
          <i
            className="block h-full rounded-full bg-ios-green transition-[width] duration-500"
            style={{ width: `${tasks.length ? (completed / tasks.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      <div
        className={cx(
          "overflow-y-auto px-[22px]",
          expanded
            ? "max-h-[65vh] min-h-[210px]"
            : "max-h-[230px] min-h-[148px] min-[1500px]:min-h-[160px] max-[800px]:max-h-[240px]",
        )}
      >
        {visible.map((task) =>
          task.id === editingId ? (
            <TaskEditor
              key={task.id}
              task={task}
              expanded={expanded}
              onSave={(patch) => onEdit(task.id, patch)}
              onDelete={() => onDelete(task.id)}
              onClose={() => setEditingId(null)}
            />
          ) : (
          <div
            key={task.id}
            className={cx(
              "group/task flex items-center gap-2.5 border-b border-sep-2 last:border-0",
              dim,
              expanded ? "min-h-[56px]" : "min-h-[40px]",
            )}
          >
            <button
              className={cx(
                tap,
                "grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border-[1.5px] hover:scale-110 active:scale-90",
                task.done
                  ? "border-ios-green bg-ios-green text-white"
                  : "border-label-3 bg-g1 text-transparent hover:border-ios-green",
              )}
              onClick={() => onToggle(task.id)}
              aria-label={`${task.title}: ${task.done ? "вернуть в задачи" : "выполнить"}`}
              aria-pressed={task.done}
            >
              <Icon
                name="check"
                size={13}
                className={cx("stroke-[2.6] transition duration-200", task.done ? "scale-100 opacity-100" : "scale-50 opacity-0")}
              />
            </button>
            <button
              type="button"
              onClick={() => setEditingId(task.id)}
              title="Изменить"
              aria-label={`Изменить: ${task.title}`}
              className={cx(
                tap,
                "min-w-0 flex-1 break-words py-2 text-left leading-[1.5]",
                expanded ? "text-[15px]" : "text-[13px] max-[800px]:text-[13px]",
                task.done ? "text-label-3 line-through" : "text-ink",
              )}
            >
              {task.title}
              {task.dueDate && (
                <small
                  className={cx(
                    "mt-px flex items-center gap-1 text-[10px] font-medium no-underline",
                    !task.done && isOverdue(task.dueDate) ? "text-ios-red" : "text-label-2",
                  )}
                >
                  <Icon name="calendar" size={10} />
                  {formatDue(task.dueDate)}
                </small>
              )}
            </button>
            <button
              type="button"
              className={cx(
                tap,
                "grid place-items-center p-1 text-label-3 hover:text-ios-blue focus-visible:opacity-100 group-hover/task:opacity-100",
                expanded ? "opacity-70" : "opacity-0 max-[800px]:opacity-65",
              )}
              onClick={() => setEditingId(task.id)}
              aria-label={`Изменить: ${task.title}`}
            >
              <Icon name="edit" size={14} />
            </button>
            <button
              className={cx(
                tap,
                "p-1.5 focus-visible:opacity-100 group-hover/task:opacity-100 max-[800px]:opacity-60",
                task.priority ? "opacity-100" : "opacity-0",
              )}
              onClick={() => onPriority(task.id)}
              aria-label={task.priority ? "Снять приоритет" : "Важная задача"}
              aria-pressed={task.priority}
              title={task.priority ? "Важная задача" : "Приоритет"}
            >
              <span
                className={cx(
                  "block h-2 w-2 rounded-full",
                  task.priority ? "bg-ios-orange shadow-[0_0_0_4px_rgba(255,149,0,0.2)]" : "bg-label-3",
                )}
              />
            </button>
            <button
              className={cx(
                tap,
                "grid place-items-center text-label-3 hover:text-ios-red focus-visible:opacity-100 group-hover/task:opacity-100",
                expanded ? "opacity-70" : "opacity-0 max-[800px]:opacity-65",
              )}
              onClick={() => onDelete(task.id)}
              aria-label={`Удалить: ${task.title}`}
            >
              <Icon name="close" size={14} />
            </button>
          </div>
          ),
        )}
        {visible.length === 0 && (
          <div className="flex min-h-[148px] items-center justify-center gap-2 px-4 py-8 text-[13px] text-ios-green">
            <Icon name="check" size={22} />
            <span>{filter === "Готово" ? "Пока нет выполненных задач" : "Всё под контролем"}</span>
          </div>
        )}
      </div>

      <form
        className={cx(
          dim,
          "mx-[22px] mb-4 mt-2.5 flex min-h-[40px] items-center gap-2 rounded-[14px] border border-edge-2 bg-g1 px-3 text-label-2 shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] focus-within:border-ios-blue/50 focus-within:ring-4 focus-within:ring-ios-blue/15",
          expanded && "max-w-[650px]",
        )}
        onSubmit={submit}
      >
        <Icon name="plus" size={16} className="text-ios-blue" />
        <input
          id="task-input"
          className={cx(
            "w-full min-w-0 flex-1 bg-transparent py-2.5 px-3 text-ink outline-none placeholder:text-label-3",
            expanded ? "text-[14px]" : "text-[13px]",
          )}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Добавить задачу"
          aria-label="Новая задача"
          maxLength={100}
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          aria-label="Добавить задачу"
          className={cx(tap, "grid h-6 w-6 place-items-center rounded-full bg-ios-blue text-white active:scale-90")}
        >
          <Icon name="chevron" size={13} />
        </button>
      </form>
    </section>
  );
}