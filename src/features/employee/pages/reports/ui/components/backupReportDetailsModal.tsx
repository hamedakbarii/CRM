import { useCallback, useEffect, useMemo, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { toPersianDigits, ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { cn } from "@/shared/lib";
import { ICONS } from "@/shared/constants/icons";
import { DialogUI } from "@/shared/ui/dialogUI";

import { getBackupReportById } from "../../services";
import type { IBackupReportRecord } from "../../services";
import {
  getEnumLabel,
  getStatusTone,
  normalizeBackupReport,
} from "../utils/reportUtils";
import type {
  IBackupReportNormalized,
  IReportEnumCatalog,
} from "../utils/reportUtils";
import { ReportBadge } from "./reportBadge";

interface BackupReportDetailsModalProps {
  report: IBackupReportNormalized;
  catalog: IReportEnumCatalog;
  onClose: () => void;
  onLoaded?: (report: IBackupReportNormalized) => void;
}

const KNOWN_REPORT_KEYS = new Set([
  "id",
  "backupreportid",
  "reportid",
  "backupid",
  "createdate",
  "createddate",
  "createdat",
  "insertdate",
  "backupdate",
  "date",
  "description",
  "descriptions",
  "note",
  "comment",
  "creatorid",
  "createdbyid",
  "createdbyuserid",
  "creatorname",
  "createdbyname",
  "creator",
  "createdby",
  "username",
  "user",
  "insertedby",
  "registeredby",
  "employeeid",
  "employeename",
  "employeefullname",
  "employee",
  "productid",
  "productname",
  "producttitle",
  "product",
  "backuptype",
  "type",
  "backupkind",
  "backuptypename",
  "backuptypetitle",
  "backuptypelabel",
  "typename",
  "typetitle",
  "backuplocationtype",
  "locationtype",
  "backuplocation",
  "location",
  "backuplocationtypename",
  "backuplocationtypetitle",
  "backuplocationtypelabel",
  "backuplocationname",
  "locationname",
  "locationtypename",
  "backupstatustype",
  "statustype",
  "backupstatus",
  "status",
  "backupstatustypename",
  "backupstatustypetitle",
  "backupstatustypelabel",
  "backupstatusname",
  "statusname",
  "statustitle",
]);

const formatRawValue = (value: any): string => {
  if (value === true) return "بله";
  if (value === false) return "خیر";
  if (typeof value === "number") return toPersianDigits(value);
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}(T|\s)/.test(value)) {
      const date = new Date(value);
      if (!Number.isNaN(date.getTime())) {
        return ToShamsiDate(value, "date-time");
      }
    }
    if (/^-?\d+(\.\d+)?$/.test(value)) return toPersianDigits(value);
    return value;
  }
  if (value && typeof value === "object") {
    if (Array.isArray(value)) {
      return value.map((item) => formatRawValue(item)).join("، ");
    }
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return "-";
};

const formatReportDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return ToShamsiDate(value, "date-time");
};

interface InfoItemProps {
  label: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}

const InfoItem = ({ label, children, fullWidth }: InfoItemProps) => (
  <div
    className={cn(
      "rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2",
      fullWidth && "sm:col-span-2 lg:col-span-3",
    )}
  >
    <p className="mb-1 text-[10px] font-medium text-slate-400">{label}</p>
    <div className="break-words text-[12px] font-medium text-slate-700">
      {children}
    </div>
  </div>
);

const ValueOrDash = ({ value }: { value?: string }) =>
  value ? (
    <span>{value}</span>
  ) : (
    <span className="text-slate-400">-</span>
  );

export const BackupReportDetailsModal = ({
  report,
  catalog,
  onClose,
  onLoaded,
}: BackupReportDetailsModalProps) => {
  const [detail, setDetail] = useState<IBackupReportNormalized | null>(null);
  const [hasError, setHasError] = useState(false);

  const fetchDetail = useCallback(
    async (
      values: { id: number | string },
      { signal }: { signal: AbortSignal },
    ) => {
      const res = await getBackupReportById(values.id, { signal });
      return res?.data
        ? normalizeBackupReport(res.data as IBackupReportRecord)
        : null;
    },
    [],
  );

  const onDetailLoaded = useCallback(
    (data: IBackupReportNormalized | null) => {
      setHasError(false);
      if (data) {
        setDetail(data);
        onLoaded?.(data);
      }
    },
    [onLoaded],
  );

  const onDetailError = useCallback((error: unknown) => {
    console.error("ERROR_IN_GET_BACKUP_REPORT_DETAIL", error);
    setHasError(true);
  }, []);

  const { isPending, onSubmit: loadDetail } = useAbortableCall(
    fetchDetail,
    onDetailLoaded,
    onDetailError,
  );

  useEffect(() => {
    if (report.id !== undefined) {
      loadDetail({ id: report.id });
    }
  }, [report.id, loadDetail]);

  const displayReport = detail ?? report;

  const extraFields = useMemo(() => {
    const raw = displayReport.raw ?? {};
    return Object.entries(raw).filter(
      ([key, value]) =>
        value !== null &&
        value !== undefined &&
        value !== "" &&
        !KNOWN_REPORT_KEYS.has(key.toLowerCase()),
    );
  }, [displayReport.raw]);

  const statusLabel = getEnumLabel(
    displayReport.backupStatusType,
    displayReport.backupStatusTypeLabel,
    catalog.backupStatuses,
  );
  const typeLabel = getEnumLabel(
    displayReport.backupType,
    displayReport.backupTypeLabel,
    catalog.backupTypes,
  );
  const locationLabel = getEnumLabel(
    displayReport.backupLocationType,
    displayReport.backupLocationTypeLabel,
    catalog.backupLocations,
  );

  return (
    <DialogUI
      open
      title="جزئیات گزارش بک‌آپ"
      onClose={onClose}
      maxWidth="md"
    >
      {isPending ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-500">
          <ICONS.Loader className="size-9 animate-spin text-primary" />
          <span className="text-xs">در حال دریافت جزئیات گزارش...</span>
        </div>
      ) : (
        <div className="flex flex-col gap-3 pb-2">
          {hasError && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-700">
              <ICONS.Info className="mt-0.5 size-4 shrink-0" />
              <span>
                دریافت جزئیات کامل گزارش انجام نشد؛ اطلاعات موجود از لیست نمایش
                داده می‌شود.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
                <ICONS.History className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  گزارش بک‌آپ
                  {displayReport.id !== undefined
                    ? ` #${toPersianDigits(String(displayReport.id))}`
                    : ""}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {displayReport.createDate
                    ? formatReportDate(displayReport.createDate)
                    : "تاریخ ثبت نامشخص"}
                </p>
              </div>
            </div>

            <ReportBadge tone={getStatusTone(statusLabel)}>
              {statusLabel}
            </ReportBadge>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem label="کارمند">
              <ValueOrDash value={displayReport.employeeName} />
            </InfoItem>
            <InfoItem label="محصول">
              <ValueOrDash value={displayReport.productName} />
            </InfoItem>
            <InfoItem label="ایجادکننده">
              <ValueOrDash value={displayReport.creatorName} />
            </InfoItem>
            <InfoItem label="تاریخ ایجاد">
              <ValueOrDash value={formatReportDate(displayReport.createDate)} />
            </InfoItem>
            <InfoItem label="نوع بک‌آپ">
              <ReportBadge tone="indigo">{typeLabel}</ReportBadge>
            </InfoItem>
            <InfoItem label="محل ذخیره‌سازی">
              <ReportBadge tone="violet">{locationLabel}</ReportBadge>
            </InfoItem>
            <InfoItem label="وضعیت بک‌آپ">
              <ReportBadge tone={getStatusTone(statusLabel)}>
                {statusLabel}
              </ReportBadge>
            </InfoItem>
            <InfoItem label="شناسه کارمند">
              <ValueOrDash
                value={
                  displayReport.employeeId !== undefined
                    ? toPersianDigits(String(displayReport.employeeId))
                    : undefined
                }
              />
            </InfoItem>
            <InfoItem label="شناسه محصول">
              <ValueOrDash
                value={
                  displayReport.productId !== undefined
                    ? toPersianDigits(String(displayReport.productId))
                    : undefined
                }
              />
            </InfoItem>
            <InfoItem label="توضیحات" fullWidth>
              {displayReport.description ? (
                <p className="whitespace-pre-wrap leading-6">
                  {displayReport.description}
                </p>
              ) : (
                <span className="text-slate-400">-</span>
              )}
            </InfoItem>
          </div>

          {extraFields.length > 0 && (
            <div className="rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-3 py-2 text-[11px] font-bold text-slate-500">
                <ICONS.Info className="size-3.5" />
                <span>سایر اطلاعات دریافتی</span>
              </div>
              <div className="divide-y divide-slate-100">
                {extraFields.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-3 px-3 py-2 text-[11px]"
                  >
                    <span className="shrink-0 text-slate-400">{key}</span>
                    <span className="break-all text-left text-slate-700">
                      {formatRawValue(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DialogUI>
  );
};
