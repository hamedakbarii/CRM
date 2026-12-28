import { ReactNode } from "react";

import {
  ToShamsiDate,
  toPersianDigits,
} from "@/shared/lib/helper/dateTimeHelper";

import type {
  IDailyReportBackup,
  IDailyReportDetail,
  IDailyReportDoneTask,
  IDailyReportTransferTask,
} from "../utils/employeeReportUtils";
import {
  getEnumLabel,
  getStatusTone,
  STATUS_TONE_CLASSES,
  type IReportEnumCatalog,
} from "../utils/reportUtils";

interface EmployeeReportDocumentProps {
  report: IDailyReportDetail;
  catalog: IReportEnumCatalog;
  employeeName?: string;
  statusLabel?: string;
  canChangeStatus?: boolean;
  onChangeStatus?: () => void;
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

const formatDuration = (value?: string | number | null) => {
  if (value === undefined || value === null || value === "") return "-";
  return toPersianDigits(String(value));
};

const Field = ({ label, value }: { label: string; value: ReactNode }) => (
  <span className="inline-flex items-center gap-1 text-sm">
    <span className="text-slate-400">{label}:</span>
    <span className="font-medium text-slate-800">{value}</span>
  </span>
);

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="mt-6 first:mt-0">
    <h3 className="mb-2 text-center text-sm font-bold text-slate-800">
      {title}
    </h3>
    <div className="space-y-2">{children}</div>
  </section>
);

const EmptyNote = ({ text }: { text: string }) => (
  <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/40 py-3 text-center text-[11px] text-slate-400">
    {text}
  </p>
);

const ItemBox = ({
  children,
  description,
}: {
  children: ReactNode;
  description?: string | null;
}) => (
  <div className="rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2 text-[11px] leading-7 text-slate-600">
    <div className="flex justify-between items-center">{children}</div>
    {description ? (
      <p className="mt-1 border-t border-dashed border-slate-200 pt-1 text-sm leading-6 text-slate-800 ">
        <span className="text-slate-400 pl-2">توضیحات: </span>
        {description}
      </p>
    ) : null}
  </div>
);

export const EmployeeReportDocument = ({
  report,
  catalog,
  employeeName,
  statusLabel,
  canChangeStatus = false,
  onChangeStatus,
}: EmployeeReportDocumentProps) => {
  const reportDate =
    report.createdAt ??
    report.updateAt ??
    report.backupReports[0]?.createDate ??
    report.doneTaskReports[0]?.createDate ??
    report.transferTaskReports[0]?.createDate;

  return (
    <article
      dir="rtl"
      className="mx-auto w-full  rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <header className="flex flex-col items-center gap-2 border-b border-dashed border-slate-300 pb-4 text-center">
        <h2 className="text-base font-bold text-slate-800">
          گزارش روزانه برنامه‌نویس
        </h2>
        {statusLabel ? (
          canChangeStatus ? (
            <button
              type="button"
              onClick={onChangeStatus}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-80 ${
                STATUS_TONE_CLASSES[getStatusTone(statusLabel)]
              }`}
            >
              {statusLabel}
              <span className="text-[9px] opacity-70">(تغییر وضعیت)</span>
            </button>
          ) : (
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                STATUS_TONE_CLASSES[getStatusTone(statusLabel)]
              }`}
            >
              {statusLabel}
            </span>
          )
        ) : null}
      </header>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] text-slate-600">
        <Field label="نام برنامه‌نویس" value={employeeName || "-"} />
        <Field label="تاریخ گزارش" value={formatDate(reportDate)} />
        <Field label="ساعت" value={formatTime(reportDate)} />
      </div>

      <div className="mt-6 space-y-6">
        <Section title="گزارش بکاپ‌گیری">
          {report.backupReports.length > 0 ? (
            report.backupReports.map((backup, index) => (
              <BackupItem
                key={`backup-${backup.id ?? index}`}
                backup={backup}
                catalog={catalog}
              />
            ))
          ) : (
            <EmptyNote text="در این گزارش بک‌آپی ثبت نشده است." />
          )}
        </Section>

        <Section title="تسک‌های بسته‌شده">
          {report.doneTaskReports.length > 0 ? (
            report.doneTaskReports.map((task, index) => (
              <DoneTaskItem key={`done-${task.id ?? index}`} task={task} />
            ))
          ) : (
            <EmptyNote text="در این گزارش تسک بسته‌شده‌ای وجود ندارد." />
          )}
        </Section>

        <Section title="تسک‌های اقدام‌شده">
          {report.transferTaskReports.length > 0 ? (
            report.transferTaskReports.map((task, index) => (
              <TransferTaskItem
                key={`transfer-${task.id ?? index}`}
                task={task}
              />
            ))
          ) : (
            <EmptyNote text="در این گزارش تسک اقدام‌شده‌ای وجود ندارد." />
          )}
        </Section>
      </div>
    </article>
  );
};

const BackupItem = ({
  backup,
  catalog,
}: {
  backup: IDailyReportBackup;
  catalog: IReportEnumCatalog;
}) => (
  <ItemBox>
    <Field label="تاریخ بکاپ" value={formatDate(backup.createDate)} />
    <Field
      label="نوع بکاپ"
      value={getEnumLabel(backup.backupType, undefined, catalog.backupTypes)}
    />
    <Field
      label="محل بکاپ"
      value={getEnumLabel(
        backup.backupLocationType,
        undefined,
        catalog.backupLocations,
      )}
    />
    <Field
      label="وضعیت بکاپ"
      value={getEnumLabel(
        backup.backupStatusType,
        undefined,
        catalog.backupStatuses,
      )}
    />
    {backup.productName ? (
      <Field label="محصول" value={backup.productName} />
    ) : null}
  </ItemBox>
);

const DoneTaskItem = ({ task }: { task: IDailyReportDoneTask }) => (
  <ItemBox description={task.description}>
    <Field
      label="شماره تسک"
      value={
        task.taskCode !== undefined &&
        task.taskCode !== null &&
        task.taskCode !== ""
          ? `#${toPersianDigits(String(task.taskCode))}`
          : "-"
      }
    />
    <Field label="نام تسک" value={task.taskTitle || "-"} />
    <Field label="وضعیت تسک" value={task.sprintStatus || "-"} />
    <Field label="زمان" value={formatDuration(task.time)} />
    <Field label="زمان دستی" value={formatDuration(task.actualTime)} />
    {task.taskboardName ? (
      <Field label="بورد" value={task.taskboardName} />
    ) : null}
    <Field label="تاریخ" value={formatDate(task.createDate)} />
  </ItemBox>
);

const TransferTaskItem = ({ task }: { task: IDailyReportTransferTask }) => (
  <ItemBox description={task.description}>
    <Field
      label="شماره تسک"
      value={
        task.taskCode !== undefined &&
        task.taskCode !== null &&
        task.taskCode !== ""
          ? `#${toPersianDigits(String(task.taskCode))}`
          : "-"
      }
    />
    <Field label="نام تسک" value={task.taskTitle || "-"} />
    {task.employeeName ? (
      <Field label="ارجاع گیرنده" value={task.employeeName} />
    ) : null}
    {task.reasonForTransfer ? (
      <Field label="دلیل ارجاع" value={task.reasonForTransfer} />
    ) : null}
    <Field label="وضعیت تسک" value={task.sprintStatus || "-"} />
    <Field label="زمان" value={formatDuration(task.time)} />
    <Field label="زمان دستی" value={formatDuration(task.actualTime)} />
    {task.taskboardName ? (
      <Field label="بورد" value={task.taskboardName} />
    ) : null}
    <Field label="تاریخ" value={formatDate(task.createDate)} />
  </ItemBox>
);
