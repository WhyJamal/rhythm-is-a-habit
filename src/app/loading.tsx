import Spinner from "@/components/spinner";

export default function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center text-label-2">
      <Spinner size={22} />
    </div>
  );
}
