import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import {
  ToShamsiDate,
  toPersianDigits,
} from "@/shared/lib/helper/dateTimeHelper";

import type { IDailyReportSummary } from "../utils/employeeReportUtils";
import {
  getStatusTone,
  STATUS_TONE_CLASSES,
} from "../utils/reportUtils";

interface DailyReportCardProps {
  report: IDailyReportSummary;
  statusLabel: string;
  onClick: () => void;
}

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return ToShamsiDate(value, "date");
};

const formatTime = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return ToShamsiDate(value, "time");
};

export const DailyReportCard = ({
  report,
  statusLabel,
  onClick,
}: DailyReportCardProps) => {
  return (
    <article
      role="button"
      tabIndex={0}
      dir="rtl"
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      className="group flex cursor-pointer flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 text-right shadow-sm transition hover:border-primary/50 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary-dark">
            <ICONS.User className="size-4" />
          </span>
          <span className="text-sm font-bold text-slate-700">
            {report.employeeName || "-"}
          </span>
          {statusLabel && statusLabel !== "-" ? (
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-medium",
                STATUS_TONE_CLASSES[getStatusTone(statusLabel)],
              )}
            >
              {statusLabel}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pr-1 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <ICONS.CalendarClock className="size-3.5" />
            {formatDate(report.createAt)}
          </span>
          <span className="inline-flex items-center gap-1">
            <ICONS.Clock className="size-3.5" />
            {formatTime(report.createAt)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
            <ICONS.History className="size-3.5 text-sky-500" />
            بک‌آپ: {toPersianDigits(report.backupReportCount)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
            <ICONS.Task className="size-3.5 text-amber-500" />
            تسک: {toPersianDigits(report.taskReportCount)}
          </span>
        </div>
        <ICONS.ChevronLeft className="size-5 text-slate-300 transition group-hover:text-primary" />
      </div>
    </article>
  );
};
