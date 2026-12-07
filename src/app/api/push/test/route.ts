import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sendToUser } from "@/lib/push";

export async function POST() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const sent = await sendToUser(userId, {
    title: "Rhythm",
    body: "Уведомления работают 🎉",
    url: "/",
    tag: "test",
    kind: "test",
  });
  return NextResponse.json({ sent });
}
