import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable from "@/shared/ui/table/muiTable";
import type { IColumn } from "@/shared/ui/table/muiTable";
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
  onPaginationLoad,
}: BackupReportsTableProps) => {
  const columns: IColumn<IBackupReportNormalized>[] = [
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
      onPaginationLoad={onPaginationLoad}
    />
  );
};
