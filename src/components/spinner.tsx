import { cx } from "@/lib/ui";

/** iPhone uslubidagi 12 ta nurli ixcham loading indikator. */
export default function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <span
      role="status"
      aria-label="Загрузка"
      className={cx("relative inline-block shrink-0", className)}
      style={{ width: size, height: size }}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <i
          key={i}
          className="absolute left-1/2 top-0 block h-full w-[9%] -translate-x-1/2"
          style={{ transform: `translateX(-50%) rotate(${i * 30}deg)` }}
        >
          <b
            className="block h-[28%] w-full animate-spoke rounded-full bg-current"
            style={{ animationDelay: `${(i - 12) * 0.083}s` }}
          />
        </i>
      ))}
    </span>
  );
}
