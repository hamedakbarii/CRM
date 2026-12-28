import { useState } from "react";
import { MenuItem } from "@mui/material";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "@/shared/ui/toast";

import {
  updateAdminDailyReportStatus,
  updateDailyReportStatus,
} from "../../services";
import type { IDailyReportSummary } from "../utils/employeeReportUtils";
import type { IEnumOption } from "../utils/reportUtils";

interface ChangeReportStatusModalProps {
  report: IDailyReportSummary;
  statusOptions: IEnumOption[];
  isAdmin?: boolean;
  onClose: () => void;
  onSuccess: (reportStatus: number | string) => void;
}

export const ChangeReportStatusModal = ({
  report,
  statusOptions,
  isAdmin = false,
  onClose,
  onSuccess,
}: ChangeReportStatusModalProps) => {
  const currentStatus =
    report.reportStatus === undefined || report.reportStatus === null
      ? ""
      : String(report.reportStatus);

  const [selectedStatus, setSelectedStatus] = useState(currentStatus);

  const { isPending, onSubmit } = useAbortableCall(
    async (values: { reportId: number | string; reportStatus: number }) =>
      isAdmin
        ? updateAdminDailyReportStatus(values.reportId, values.reportStatus)
        : updateDailyReportStatus(values.reportId, values.reportStatus),
    (res) => {
      toast.success(res?.message || "وضعیت گزارش با موفقیت تغییر کرد");
      onSuccess(selectedStatus);
      onClose();
    },
    (error) => console.error("ERROR_IN_UPDATE_DAILY_REPORT_STATUS", error),
  );

  const hasReportId = report.id !== undefined && report.id !== null;

  const handleSubmit = () => {
    if (isPending || !hasReportId) return;
    if (selectedStatus === "" || selectedStatus === currentStatus) return;

    const numericStatus = Number(selectedStatus);
    if (!Number.isFinite(numericStatus)) return;

    onSubmit({ reportId: report.id as number | string, reportStatus: numericStatus });
  };

  const submitDisabled =
    isPending ||
    !hasReportId ||
    selectedStatus === "" ||
    selectedStatus === currentStatus ||
    statusOptions.length === 0;

  return (
    <DialogUI open title="تغییر وضعیت گزارش" onClose={onClose} maxWidth="xs">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
        className="space-y-3"
      >
        {statusOptions.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center text-[11px] text-slate-400">
            گزینه‌های وضعیت در دسترس نیستند.
          </p>
        ) : (
          <SelectFieldUI
            label="وضعیت گزارش"
            required
            value={selectedStatus}
            disabled={isPending}
            onChange={(event) =>
              setSelectedStatus(String(event.target.value ?? ""))
            }
          >
            <MenuItem value="" disabled>
              انتخاب کنید
            </MenuItem>
            {statusOptions.map((option) => (
              <MenuItem
                key={`${typeof option.value}-${option.value}`}
                value={String(option.value)}
                disabled={String(option.value) === currentStatus}
              >
                {option.label}
              </MenuItem>
            ))}
          </SelectFieldUI>
        )}

        <SubmitButtons
          loading={isPending}
          disabled={submitDisabled}
          submitLabel="ثبت وضعیت"
          onCancel={onClose}
        />
      </form>
    </DialogUI>
  );
};
