import { redirect } from "next/navigation";
import AuthShell from "@/components/auth-shell";
import LoginForm from "@/components/login-form";
import { auth } from "@/lib/auth";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/");
  return (
    <AuthShell title="С возвращением" subtitle="Войдите, чтобы продолжить отслеживать свои привычки">
      <LoginForm />
    </AuthShell>
  );
}
