export default function Brand({ size = "md" }: { size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <span
      className={`flex items-center font-extrabold tracking-[-0.07em] text-ink ${lg ? "gap-3 text-[34px]" : "gap-2.5 text-[26px]"}`}
    >
      <span
        className={`flex items-center justify-center gap-[3px] border border-edge bg-linear-to-br from-ios-green to-ios-blue shadow-[0_4px_12px_-3px_rgba(0,122,255,0.5),inset_0_1px_1px_rgba(255,255,255,0.6)] ${lg ? "h-12 w-12 rounded-[15px]" : "h-[30px] w-[30px] rounded-[9px]"}`}
      >
        <i className={`block rounded-full bg-g3 ${lg ? "h-3 w-1" : "h-2 w-[3px]"}`} />
        <i className={`block rounded-full bg-g3 ${lg ? "h-6 w-1" : "h-4 w-[3px]"}`} />
        <i className={`block rounded-full bg-g3 ${lg ? "h-[18px] w-1" : "h-3 w-[3px]"}`} />
      </span>
      <span>
        ритм<span className="-ml-2 text-ios-green">.</span>
      </span>
    </span>
  );
}
