import { cn } from "@/shared/lib";

interface LoadingProps {
  label?: string;
  className?: string;
}

export default function Loading({
  label = "در حال بارگذاری...",
  className,
}: LoadingProps) {
  return (
    <div
      className={cn(
        "fixed inset-0 z-[99] flex items-center justify-center bg-transparent backdrop-blur-md animate-fade-in",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-white/80 px-10 py-8 shadow-2xl ring-1 ring-black/5">
        <div className="relative flex size-24 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <img
            src="/images/mainLogo.png"
            alt="پارسیز طب"
            className="size-16 object-contain"
          />
        </div>
        <span className="animate-pulse text-sm text-gray-700">{label}</span>
      </div>
    </div>
  );
}
