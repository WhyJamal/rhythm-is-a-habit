import { redirect } from "next/navigation";
import AuthShell from "@/components/auth-shell";
import RegisterForm from "@/components/register-form";
import { auth } from "@/lib/auth";

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/");
  return (
    <AuthShell title="Создать аккаунт" subtitle="Личное пространство для ваших привычек и задач">
      <RegisterForm />
    </AuthShell>
  );
}
