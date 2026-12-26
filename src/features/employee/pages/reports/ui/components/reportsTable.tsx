import MuiTable from "@/shared/ui/table/muiTable";
import type { IColumn } from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { ICONS } from "@/shared/constants/icons";
import {
  ToShamsiDate,
  toPersianDigits,
} from "@/shared/lib/helper/dateTimeHelper";

import type {
  IDailyReportPagination,
  IDailyReportSummary,
} from "../utils/employeeReportUtils";
import {
  getEnumLabel,
  getStatusTone,
  type IEnumOption,
} from "../utils/reportUtils";

interface ReportsTableProps {
  reports: IDailyReportSummary[];
  pagination: IDailyReportPagination;
  statusOptions: IEnumOption[];
  isLoading: boolean;
  canChangeStatus?: boolean;
  onOpenReport: (report: IDailyReportSummary) => void;
  onChangeStatus?: (report: IDailyReportSummary) => void;
  onPaginationLoad: (page: number, size: number) => void;
}

type StatusVariant = "primary" | "success" | "error" | "warning" | "inherit";

const getStatusVariant = (label: string): StatusVariant => {
  const tone = getStatusTone(label);
  if (tone === "emerald") return "success";
  if (tone === "rose") return "error";
  if (tone === "amber") return "warning";
  return "primary";
};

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

export const ReportsTable = ({
  reports,
  pagination,
  statusOptions,
  isLoading,
  canChangeStatus,
  onOpenReport,
  onChangeStatus,
  onPaginationLoad,
}: ReportsTableProps) => {
  const columns: IColumn<IDailyReportSummary>[] = [
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "کارمند",
      width: 220,
      render: (value: string | undefined) => (
        <PopoverCol
          title={value || "-"}
          maxLengthValue={50}
          className="text-xs"
        />
      ),
    },
    {
      key: "createAt",
      dataIndex: "createAt",
      title: "تاریخ گزارش",
      width: 120,
      render: (value: string | undefined) => (
        <span className="text-xs">{formatDate(value)}</span>
      ),
    },
    {
      key: "createAtTime",
      dataIndex: "createAt",
      title: "ساعت",
      width: 100,
      render: (value: string | undefined) => (
        <span className="text-xs">{formatTime(value)}</span>
      ),
    },
    {
      key: "reportStatus",
      dataIndex: "reportStatus",
      title: "وضعیت گزارش",
      width: 160,
      render: (_value, report) => {
        const statusLabel = getEnumLabel(
          report.reportStatus,
          report.reportStatusLabel,
          statusOptions,
        );
        if (!statusLabel || statusLabel === "-") {
          return <span className="text-xs">-</span>;
        }
        return (
          <div className="flex justify-center text-[11px]">
            <BadgeUI
              label={statusLabel}
              varriant={getStatusVariant(statusLabel)}
              className="!rounded-md !px-2 !py-1"
            />
          </div>
        );
      },
    },
    {
      key: "backupReportCount",
      dataIndex: "backupReportCount",
      title: "تعداد بک‌آپ",
      width: 110,
      render: (value: number) => (
        <span className="text-xs">{toPersianDigits(value ?? 0)}</span>
      ),
    },
    {
      key: "taskReportCount",
      dataIndex: "taskReportCount",
      title: "تعداد تسک",
      width: 110,
      render: (value: number) => (
        <span className="text-xs">{toPersianDigits(value ?? 0)}</span>
      ),
    },
    {
      key: "actions",
      dataIndex: "id",
      title: "عملیات",
      width: canChangeStatus ? 110 : 80,
      render: (_value, report) => (
        <div className="flex justify-center gap-1">
          {canChangeStatus &&
            onChangeStatus &&
            report.id !== undefined &&
            report.id !== null && (
              <TooltipUI title="تغییر وضعیت" placement="bottom">
                <ButtonUI
                  type="button"
                  disabled={isLoading}
                  className="!min-w-fit !border-none !bg-transparent !p-1 !shadow-none opacity-70 transition-all hover:opacity-100"
                  onClick={(event) => {
                    event.stopPropagation();
                    onChangeStatus(report);
                  }}
                >
                  <ICONS.ChangeStatus className="size-4 text-amber-600" />
                </ButtonUI>
              </TooltipUI>
            )}
        </div>
      ),
    },
  ];

  return (
    <MuiTable
      loading={isLoading}
      rowKey="key"
      columns={columns}
      data={reports}
      pageNumber={pagination.pageNumber}
      totalPages={pagination.totalPages}
      totalCount={pagination.totalCount}
      pageSize={pagination.pageSize}
      onClick={onOpenReport}
      onPaginationLoad={onPaginationLoad}
    />
  );
};
