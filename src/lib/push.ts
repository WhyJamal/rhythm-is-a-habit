import webpush from "web-push";
import { prisma } from "@/lib/prisma";

let ready = false;

function init() {
  if (ready) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT ?? "mailto:admin@example.com", pub, priv);
  ready = true;
  return true;
}

export type PushPayload = { title: string; body: string; url?: string; tag?: string; kind?: "habit" | "task" | "test" };

/** Foydalanuvchining barcha qurilmalariga yuboradi; o'lik obunalarni o'chiradi. */
export async function sendToUser(userId: string, payload: PushPayload): Promise<number> {
  if (!init()) return 0;
  const subs = await prisma.pushSubscription.findMany({ where: { userId } });
  let sent = 0;
  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload),
          { TTL: 3600, urgency: "high" },
        );
        sent++;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await prisma.pushSubscription.deleteMany({ where: { id: sub.id } });
        }
      }
    }),
  );
  return sent;
}
