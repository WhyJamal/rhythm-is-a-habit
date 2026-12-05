import Ambient from "@/components/ambient";
import Brand from "@/components/brand";
import { ThemeButton } from "@/components/theme-toggle";
import { appBackground, cx, glassStrong } from "@/lib/ui";

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cx(
        "relative isolate flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10",
        appBackground,
      )}
    >
      <Ambient />
      <ThemeButton className="absolute right-4 top-4" />
      <div className="w-full max-w-[400px] animate-appear">
        <div className="mb-7 flex justify-center">
          <Brand size="lg" />
        </div>
        <div className={cx(glassStrong, "rounded-[40px] p-8 max-[420px]:p-6")}>
          <h1 className="text-[26px] font-bold tracking-[-0.04em]">{title}</h1>
          <p className="mb-6 mt-1 text-[13px] text-label-2">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
