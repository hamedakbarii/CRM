import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import type { BackupEnumValue } from "../../services";

export type ReportEnumValue = BackupEnumValue;

export interface IEnumOption {
  value: ReportEnumValue;
  label: string;
}

export interface IReportEnumCatalog {
  backupTypes: IEnumOption[];
  backupLocations: IEnumOption[];
  backupStatuses: IEnumOption[];
  reportStatuses: IEnumOption[];
}

export const EMPTY_REPORT_ENUM_CATALOG: IReportEnumCatalog = {
  backupTypes: [],
  backupLocations: [],
  backupStatuses: [],
  reportStatuses: [],
};

export const getEnumFallbackLabel = (value: ReportEnumValue) =>
  `کد ${toPersianDigits(String(value))}`;

export const getEnumLabel = (
  value: ReportEnumValue | undefined,
  explicitLabel: string | undefined,
  options: IEnumOption[],
): string => {
  if (explicitLabel) return explicitLabel;
  if (value === undefined || value === null || value === "") return "-";

  const found = options.find(
    (option) => String(option.value) === String(value),
  );
  if (found) return found.label;

  if (typeof value === "string" && !/^-?\d+$/.test(value)) return value;
  return getEnumFallbackLabel(value);
};

export const getStatusTone = (
  label: string | undefined,
): "emerald" | "rose" | "amber" | "sky" => {
  const value = (label ?? "").toLowerCase();
  if (/(انتظار|در حال|pending|progress|processing|waiting)/.test(value)) {
    return "amber";
  }
  if (/(ناموفق|خطا|شکست|رد|غیرفعال|نشده|fail|error|rejected|canceled|cancelled)/.test(value)) {
    return "rose";
  }
  if (/(موفق|تایید|تأیید|کامل|فعال|success|completed|done|active)/.test(value)) {
    return "emerald";
  }
  return "sky";
};

export const STATUS_TONE_CLASSES: Record<
  ReturnType<typeof getStatusTone>,
  string
> = {
  emerald: "bg-emerald-50 text-emerald-600 border-emerald-200",
  rose: "bg-rose-50 text-rose-600 border-rose-200",
  amber: "bg-amber-50 text-amber-600 border-amber-200",
  sky: "bg-sky-50 text-sky-600 border-sky-200",
};
