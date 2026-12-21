import { ReactNode } from "react";

import { cn } from "@/shared/lib";

export type ReportBadgeTone =
  | "slate"
  | "sky"
  | "emerald"
  | "amber"
  | "rose"
  | "violet"
  | "indigo";

const toneClasses: Record<ReportBadgeTone, string> = {
  slate: "bg-slate-100 text-slate-600",
  sky: "bg-sky-50 text-sky-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  violet: "bg-violet-50 text-violet-600",
  indigo: "bg-indigo-50 text-indigo-600",
};

interface ReportBadgeProps {
  children: ReactNode;
  tone?: ReportBadgeTone;
  className?: string;
  title?: string;
}

export const ReportBadge = ({
  children,
  tone = "slate",
  className,
  title,
}: ReportBadgeProps) => (
  <span
    title={title}
    className={cn(
      "inline-flex max-w-full items-center justify-center truncate rounded-full px-2 py-0.5 text-[10px] font-medium leading-5",
      toneClasses[tone],
      className,
    )}
  >
    {children}
  </span>
);
