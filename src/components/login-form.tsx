"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";
import Spinner from "@/components/spinner";
import { btnPrimary, cx, field } from "@/lib/ui";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.error) {
      setError("Неверная почта или пароль");
      setBusy(false);
      return;
    }
    router.replace("/");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        className={field}
        type="email"
        required
        autoComplete="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className={field}
        type="password"
        required
        autoComplete="current-password"
        placeholder="Пароль"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p className="px-1 text-[13px] text-ios-red">{error}</p>}
      <button type="submit" disabled={busy} className={cx(btnPrimary, "mt-2 w-full py-3.5 text-[15px]")}>
        {busy && <Spinner size={16} />}
        {busy ? "Входим…" : "Войти"}
      </button>
      <p className="pt-3 text-center text-[13px] text-label-2">
        Нет аккаунта?{" "}
        <Link href="/register" className="font-semibold text-ios-blue hover:underline">
          Зарегистрироваться
        </Link>
      </p>
    </form>
  );
}
