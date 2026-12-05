"use client";

import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Icon from "@/components/icon";
import Spinner from "@/components/spinner";
import { changePassword, updateProfile } from "@/lib/actions";
import { btnPrimary, btnSecondary, cx, field } from "@/lib/ui";

type Notice = { kind: "ok" | "error"; text: string } | null;

function NoticeLine({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <p className={cx("px-1 text-[13px]", notice.kind === "ok" ? "text-ios-greentext" : "text-ios-red")}>
      {notice.text}
    </p>
  );
}

export function NameForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await updateProfile(name);
    setNotice(res.ok ? { kind: "ok", text: "Имя обновлено" } : { kind: "error", text: res.error });
    setBusy(false);
    if (res.ok) router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-[12px] font-medium text-label-2">
        Имя
        <input
          className={cx(field, "mt-1.5")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={50}
          required
        />
      </label>
      <NoticeLine notice={notice} />
      <button className={btnPrimary} type="submit" disabled={busy || name.trim() === initialName}>
        {busy && <Spinner size={15} />}
        Сохранить
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await changePassword(current, next);
    if (res.ok) {
      setNotice({ kind: "ok", text: "Пароль изменён" });
      setCurrent("");
      setNext("");
    } else {
      setNotice({ kind: "error", text: res.error });
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        className={field}
        type="password"
        required
        autoComplete="current-password"
        placeholder="Текущий пароль"
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
      />
      <input
        className={field}
        type="password"
        required
        minLength={8}
        maxLength={72}
        autoComplete="new-password"
        placeholder="Новый пароль (минимум 8 символов)"
        value={next}
        onChange={(e) => setNext(e.target.value)}
      />
      <NoticeLine notice={notice} />
      <button className={btnPrimary} type="submit" disabled={busy || !current || next.length < 8}>
        {busy && <Spinner size={15} />}
        Изменить пароль
      </button>
    </form>
  );
}

export function SignOutButton() {
  return (
    <button className={cx(btnSecondary, "text-ios-red")} onClick={() => signOut({ callbackUrl: "/login" })}>
      <Icon name="logout" size={16} />
      Выйти из аккаунта
    </button>
  );
}
