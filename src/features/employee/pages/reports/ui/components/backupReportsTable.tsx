import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
// import { ICONS } from "@/shared/constants/icons";
import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable from "@/shared/ui/table/muiTable";
import type { IColumn } from "@/shared/ui/table/muiTable";
// import { TooltipUI } from "@/shared/ui/tooltipUI";

import { getEnumLabel, getStatusTone } from "../utils/reportUtils";
import type {
  IBackupReportNormalized,
  IBackupReportPagination,
  IReportEnumCatalog,
} from "../utils/reportUtils";
import { ReportBadge } from "./reportBadge";

interface BackupReportsTableProps {
  reports: IBackupReportNormalized[];
  pagination: IBackupReportPagination;
  catalog: IReportEnumCatalog;
  loading?: boolean;
  selectedReport?: IBackupReportNormalized | null;
  onRowClick: (report: IBackupReportNormalized) => void;
  onPaginationLoad: (pageZeroBased: number, pageSize: number) => void;
}

const renderDateCell = (value?: string) => {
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

const renderNameCell = (value?: string) =>
  value ? (
    <PopoverCol
      title={value}
      maxLengthValue={24}
      className="text-[11px] text-slate-700"
    />
  ) : (
    <span className="text-slate-400">-</span>
  );

export const BackupReportsTable = ({
  reports,
  pagination,
  catalog,
  loading,
  selectedReport,
  // onRowClick,
  onPaginationLoad,
}: BackupReportsTableProps) => {
  const columns: IColumn<IBackupReportNormalized>[] = [
    {
      key: "id",
      dataIndex: "id",
      title: "شناسه",
      width: 75,
      render: (value) =>
        value !== undefined && value !== null ? (
          <span className="text-[11px] font-medium text-slate-500">
            {`#${toPersianDigits(String(value))}`}
          </span>
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 125,
      render: (value) => renderDateCell(value),
    },
    {
      key: "backupType",
      dataIndex: "backupType",
      title: "نوع بک‌آپ",
      width: 115,
      render: (_, record) => {
        const label = getEnumLabel(
          record.backupType,
          record.backupTypeLabel,
          catalog.backupTypes,
        );
        return (
          <ReportBadge tone="indigo" title={label}>
            {label}
          </ReportBadge>
        );
      },
    },
    {
      key: "backupLocationType",
      dataIndex: "backupLocationType",
      title: "محل ذخیره‌سازی",
      width: 125,
      render: (_, record) => {
        const label = getEnumLabel(
          record.backupLocationType,
          record.backupLocationTypeLabel,
          catalog.backupLocations,
        );
        return (
          <ReportBadge tone="violet" title={label}>
            {label}
          </ReportBadge>
        );
      },
    },
    {
      key: "backupStatusType",
      dataIndex: "backupStatusType",
      title: "وضعیت بک‌آپ",
      width: 115,
      render: (_, record) => {
        const label = getEnumLabel(
          record.backupStatusType,
          record.backupStatusTypeLabel,
          catalog.backupStatuses,
        );
        return (
          <ReportBadge tone={getStatusTone(label)} title={label}>
            {label}
          </ReportBadge>
        );
      },
    },
    {
      key: "employeeName",
      dataIndex: "employeeName",
      title: "کارمند",
      width: 120,
      render: (value) => renderNameCell(value),
    },
    {
      key: "productName",
      dataIndex: "productName",
      title: "محصول",
      width: 135,
      render: (value) => renderNameCell(value),
    },
    {
      key: "creatorName",
      dataIndex: "creatorName",
      title: "ایجادکننده",
      width: 120,
      render: (value) => renderNameCell(value),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 220,
      render: (value) =>
        value ? (
          <PopoverCol
            title={value}
            maxLengthValue={55}
            className="text-[11px] text-slate-600"
          />
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
    // {
    //   key: "actions",
    //   dataIndex: "id",
    //   title: "عملیات",
    //   width: 70,
    //   render: (_, record) => (
    //     <TooltipUI title="مشاهده جزئیات">
    //       <span
    //         role="button"
    //         tabIndex={0}
    //         onClick={(event) => {
    //           event.stopPropagation();
    //           onRowClick(record);
    //         }}
    //         onKeyDown={(event) => {
    //           if (event.key === "Enter" || event.key === " ") {
    //             event.preventDefault();
    //             event.stopPropagation();
    //             onRowClick(record);
    //           }
    //         }}
    //         className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-primary-dark transition-colors hover:bg-primary/10"
    //       >
    //         <ICONS.Eye className="size-4" />
    //       </span>
    //     </TooltipUI>
    //   ),
    // },
  ];

  return (
    <MuiTable
      loading={loading}
      rowKey="id"
      columns={columns}
      data={reports}
      selectedRow={selectedReport}
      pageNumber={pagination.pageNumber}
      pageSize={pagination.pageSize}
      totalCount={pagination.totalCount}
      totalPages={pagination.totalPages}
      // onClick={onRowClick}
      // onDoubleClick={onRowClick}
      onPaginationLoad={onPaginationLoad}
    />
  );
};
