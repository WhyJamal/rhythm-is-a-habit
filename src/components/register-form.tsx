"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";
import Spinner from "@/components/spinner";
import { btnPrimary, cx, field } from "@/lib/ui";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "Не удалось создать аккаунт");
      setBusy(false);
      return;
    }

    const login = await signIn("credentials", { email, password, redirect: false });
    if (login?.error) {
      router.replace("/login");
      return;
    }
    router.replace("/");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        className={field}
        required
        minLength={2}
        maxLength={50}
        autoComplete="name"
        placeholder="Имя"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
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
        minLength={8}
        maxLength={72}
        autoComplete="new-password"
        placeholder="Пароль (минимум 8 символов)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p className="px-1 text-[13px] text-ios-red">{error}</p>}
      <button type="submit" disabled={busy} className={cx(btnPrimary, "mt-2 w-full py-3.5 text-[15px]")}>
        {busy && <Spinner size={16} />}
        {busy ? "Создаём аккаунт…" : "Создать аккаунт"}
      </button>
      <p className="pt-3 text-center text-[13px] text-label-2">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="font-semibold text-ios-blue hover:underline">
          Войти
        </Link>
      </p>
    </form>
  );
}
