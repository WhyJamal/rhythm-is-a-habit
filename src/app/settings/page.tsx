import Link from "next/link";
import { redirect } from "next/navigation";
import Ambient from "@/components/ambient";
import Icon from "@/components/icon";
import SettingsForm from "@/components/settings-form";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SOLAR, parseAdjust, toMadhab, toMethod } from "@/lib/solar";
import { appBackground, cx, tap } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/login");

  return (
    <div className={cx("relative isolate min-h-dvh overflow-hidden px-4 py-8", appBackground)}>
      <Ambient />
      <div className="mx-auto max-w-[560px] animate-appear space-y-4">
        <Link
          href="/"
          className={cx(tap, "inline-flex items-center gap-1 text-[14px] font-medium text-ios-blue hover:opacity-70")}
        >
          <Icon name="chevron" size={15} className="rotate-180" />
          Назад
        </Link>
        <h1 className="px-1 text-[28px] font-bold tracking-[-0.04em]">Настройки</h1>
        <SettingsForm
          initial={{
            name: user.locationName ?? "",
            lat: user.lat ?? DEFAULT_SOLAR.lat,
            lon: user.lon ?? DEFAULT_SOLAR.lon,
            method: toMethod(user.prayerMethod),
            madhab: toMadhab(user.asrMadhab),
            timezone: user.timezone,
            adjust: parseAdjust(user.prayerAdjust),
            hasLocation: user.lat !== null && user.lon !== null,
          }}
        />
      </div>
    </div>
  );
}
