import {
  ToShamsiDate,
  toPersianDigits,
} from "@/shared/lib/helper/dateTimeHelper";
import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable from "@/shared/ui/table/muiTable";
import type { IColumn } from "@/shared/ui/table/muiTable";

import {
  getTaskStatusLabel,
  getTaskStatusTone,
  type ITaskReportNormalized,
  type ITaskReportPagination,
} from "../utils/taskReportUtils";
import { ReportBadge } from "./reportBadge";

interface TaskReportsTableProps {
  reports: ITaskReportNormalized[];
  pagination: ITaskReportPagination;
  loading?: boolean;
  onPaginationLoad: (pageZeroBased: number, pageSize: number) => void;
}

const renderDateCell = (value?: string | null) => {
  if (!value) return <span className="text-slate-400">-</span>;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return <span className="text-[11px] text-slate-600">{value}</span>;
  }

  return (
    <div className="flex flex-col items-center leading-tight">
      <span className="text-[11px] font-medium text-slate-700">
        {ToShamsiDate(value, "date")}
      </span>
      <span className="text-[10px] text-slate-400">
        {ToShamsiDate(value, "time")}
      </span>
    </div>
  );
};

const renderTextCell = (value?: string | number | null) =>
  value !== undefined && value !== null && value !== "" ? (
    <PopoverCol
      title={String(value)}
      maxLengthValue={30}
      className="text-[11px] text-slate-700"
    />
  ) : (
    <span className="text-slate-400">-</span>
  );

const renderDurationCell = (value?: string | number | null) =>
  value !== undefined && value !== null && value !== "" ? (
    <span className="text-[11px] font-medium text-slate-600">
      {toPersianDigits(String(value))}
    </span>
  ) : (
    <span className="text-slate-400">-</span>
  );

export const TaskReportsTable = ({
  reports,
  pagination,
  loading,
  onPaginationLoad,
}: TaskReportsTableProps) => {
  const columns: IColumn<ITaskReportNormalized>[] = [
    {
      key: "taskCode",
      dataIndex: "taskCode",
      title: "کد تسک",
      width: 85,
      render: (value) =>
        value !== undefined && value !== null && value !== "" ? (
          <span className="text-[11px] font-medium text-slate-600">
            {`#${toPersianDigits(String(value))}`}
          </span>
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
    {
      key: "taskTitle",
      dataIndex: "taskTitle",
      title: "عنوان تسک",
      width: 190,
      render: (value) => renderTextCell(value),
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "کارمند",
      width: 120,
      render: (value) => renderTextCell(value),
    },
    {
      key: "startDate",
      dataIndex: "startDate",
      title: "تاریخ شروع",
      width: 120,
      render: (value) => renderDateCell(value),
    },
    {
      key: "startTaskStatus",
      dataIndex: "startTaskStatus",
      title: "وضعیت شروع",
      width: 125,
      render: (_, record) => {
        const label = getTaskStatusLabel(record.startTaskStatus);
        return (
          <ReportBadge
            tone={getTaskStatusTone(record.startTaskStatus)}
            title={label}
          >
            {label}
          </ReportBadge>
        );
      },
    },
    {
      key: "endDate",
      dataIndex: "endDate",
      title: "تاریخ پایان",
      width: 120,
      render: (value) => renderDateCell(value),
    },
    {
      key: "endTaskStatus",
      dataIndex: "endTaskStatus",
      title: "وضعیت پایان",
      width: 125,
      render: (_, record) => {
        const label = getTaskStatusLabel(record.endTaskStatus);
        return (
          <ReportBadge
            tone={getTaskStatusTone(record.endTaskStatus)}
            title={label}
          >
            {label}
          </ReportBadge>
        );
      },
    },
    {
      key: "time",
      dataIndex: "time",
      title: "زمان",
      width: 95,
      render: (value) => renderDurationCell(value),
    },
    {
      key: "actualTime",
      dataIndex: "actualTime",
      title: "زمان واقعی",
      width: 95,
      render: (value) => renderDurationCell(value),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 190,
      render: (value) =>
        value ? (
          <PopoverCol
            title={String(value)}
            maxLengthValue={45}
            className="text-[11px] text-slate-600"
          />
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
  ];

  return (
    <MuiTable
      loading={loading}
      rowKey="id"
      columns={columns}
      data={reports}
      pageNumber={pagination.pageNumber}
      pageSize={pagination.pageSize}
      totalCount={pagination.totalCount}
      totalPages={pagination.totalPages}
      onPaginationLoad={onPaginationLoad}
    />
  );
};
