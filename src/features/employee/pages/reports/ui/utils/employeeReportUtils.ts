import type { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

import type { IEmployeeReportParams } from "../../services";
import { dayToIsoBoundary } from "./reportUtils";

export type ReportEnumValue = number | string;

export interface IEmployeeReportBackup {
  id?: number | string;
  createDate?: string;
  productName?: string;
  backupType?: ReportEnumValue;
  backupLocationType?: ReportEnumValue;
  backupStatusType?: ReportEnumValue;
}

export interface IEmployeeReportDoneTask {
  id?: number | string;
  createDate?: string;
  taskCode?: string | number;
  taskTitle?: string;
  taskboardName?: string;
  sprintStatus?: string;
  time?: string | number | null;
  actualTime?: string | number | null;
  description?: string | null;
}

export interface IEmployeeReportTransferTask extends IEmployeeReportDoneTask {
  employeeId?: number | string;
  employeeName?: string;
  reasonForTransfer?: string | null;
}

export interface IEmployeeReportItem {
  key: string;
  id?: number | string;
  employeeId?: number | string;
  employeeName?: string;
  backupReports: IEmployeeReportBackup[];
  doneTaskReports: IEmployeeReportDoneTask[];
  transferTaskReports: IEmployeeReportTransferTask[];
  createdAt?: string;
  updateAt?: string;
}

export interface IEmployeeReportPagination {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface IEmployeeReportsResult {
  list: IEmployeeReportItem[];
  pagination: IEmployeeReportPagination;
}

export interface IEmployeeReportFilters {
  employeeId: number | null;
  dateRange: DayRange;
}

export const createEmptyEmployeeReportFilters =
  (): IEmployeeReportFilters => ({
    employeeId: null,
    dateRange: { from: null, to: null },
  });

const pickValue = (
  record: Record<string, any> | undefined | null,
  keys: string[],
): any => {
  if (!record || typeof record !== "object") return undefined;
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
};

const toId = (value: any): number | string | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
    return trimmed;
  }
  return undefined;
};

const toNumber = (value: any): number | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
};

const toStringValue = (value: any): string | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (typeof value === "object") {
    const nested = pickValue(value, ["name", "title", "label", "fullName"]);
    return nested === undefined ? undefined : String(nested);
  }
  return undefined;
};

const toEnumValue = (value: any): ReportEnumValue | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
    return trimmed;
  }
  return undefined;
};

const toDateString = (value: any): string | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" || typeof value === "number") return String(value);
  return undefined;
};

const normalizeBackupReport = (record: any): IEmployeeReportBackup => {
  const product = pickValue(record, ["product", "productName", "productTitle"]);
  const productName =
    typeof product === "object" && product
      ? toStringValue(pickValue(product, ["name", "title", "label"]))
      : toStringValue(product);

  return {
    id: toId(pickValue(record, ["id", "backupReportId"])),
    createDate: toDateString(
      pickValue(record, ["createDate", "createdAt", "date"]),
    ),
    productName,
    backupType: toEnumValue(pickValue(record, ["backupType"])),
    backupLocationType: toEnumValue(
      pickValue(record, ["backupLocationType"]),
    ),
    backupStatusType: toEnumValue(pickValue(record, ["backupStatusType"])),
  };
};

const normalizeTaskReport = (record: any): IEmployeeReportDoneTask => ({
  id: toId(pickValue(record, ["id", "taskReportId"])),
  createDate: toDateString(pickValue(record, ["createDate", "createdAt"])),
  taskCode: pickValue(record, ["taskCode", "code"]),
  taskTitle: toStringValue(pickValue(record, ["taskTitle", "title"])),
  taskboardName: toStringValue(
    pickValue(record, ["taskboardName", "taskBoardName", "taskBoard"]),
  ),
  sprintStatus: toStringValue(
    pickValue(record, ["sprintStatus", "status", "taskStatus"]),
  ),
  time: pickValue(record, ["time"]),
  actualTime: pickValue(record, ["actualTime"]),
  description: toStringValue(pickValue(record, ["description", "note"])),
});

const normalizeTransferTaskReport = (
  record: any,
): IEmployeeReportTransferTask => {
  const employee = pickValue(record, ["employee", "receiverEmployee"]);

  return {
    ...normalizeTaskReport(record),
    employeeId:
      typeof employee === "object" && employee
        ? toId(pickValue(employee, ["id"]))
        : undefined,
    employeeName:
      typeof employee === "object" && employee
        ? toStringValue(pickValue(employee, ["name", "fullName", "title"]))
        : toStringValue(pickValue(record, ["employeeName"])),
    reasonForTransfer: toStringValue(
      pickValue(record, ["reasonForTransfer", "reason", "transferReason"]),
    ),
  };
};

export const normalizeEmployeeReport = (
  record: any,
  index: number,
): IEmployeeReportItem => {
  const employee = pickValue(record, ["employee", "user"]);
  const employeeId =
    typeof employee === "object" && employee
      ? toId(pickValue(employee, ["id", "employeeId"]))
      : toId(pickValue(record, ["employeeId"]));
  const employeeName =
    typeof employee === "object" && employee
      ? toStringValue(pickValue(employee, ["name", "fullName", "title"]))
      : toStringValue(pickValue(record, ["employeeName"]));
  const id = toId(pickValue(record, ["id"]));

  const backupReports = Array.isArray(record?.backupReports)
    ? record.backupReports
        .filter((item: any) => item && typeof item === "object")
        .map(normalizeBackupReport)
    : [];
  const doneTaskReports = Array.isArray(record?.doneTaskReports)
    ? record.doneTaskReports
        .filter((item: any) => item && typeof item === "object")
        .map(normalizeTaskReport)
    : [];
  const transferTaskReports = Array.isArray(record?.transferTaskReports)
    ? record.transferTaskReports
        .filter((item: any) => item && typeof item === "object")
        .map(normalizeTransferTaskReport)
    : [];

  return {
    key:
      id !== undefined
        ? `report-${id}`
        : `report-${employeeId ?? "employee"}-${index}`,
    id,
    employeeId,
    employeeName,
    backupReports,
    doneTaskReports,
    transferTaskReports,
    createdAt: toDateString(pickValue(record, ["createdAt", "createDate"])),
    updateAt: toDateString(pickValue(record, ["updateAt", "updatedAt"])),
  };
};

export const normalizeEmployeeReportsResponse = (
  payload: any,
  fallback: { pageNumber: number; pageSize: number },
): IEmployeeReportsResult => {
  const container =
    payload?.value ??
    payload?.data?.value ??
    payload?.data ??
    payload ??
    {};
  const rawList = Array.isArray(container?.list) ? container.list : [];
  const pagination = container?.pagination ?? container?.page ?? {};

  const list = rawList
    .filter((item: any) => item && typeof item === "object")
    .map((item: any, index: number) => normalizeEmployeeReport(item, index));

  const pageNumber =
    toNumber(
      pagination?.pageNumber ??
        pagination?.currentPage ??
        pagination?.page,
    ) ?? fallback.pageNumber;
  const pageSize =
    toNumber(
      pagination?.pageSize ??
        pagination?.perPage ??
        pagination?.limit ??
        pagination?.size,
    ) ?? fallback.pageSize;
  const safePageSize = Math.max(1, pageSize);
  const totalCount =
    toNumber(
      pagination?.totalCount ??
        pagination?.totalItems ??
        pagination?.total ??
        pagination?.count,
    ) ?? list.length;
  const totalPages =
    toNumber(pagination?.totalPages ?? pagination?.pageCount) ??
    Math.max(1, Math.ceil(totalCount / safePageSize));

  return {
    list,
    pagination: {
      pageNumber: Math.max(1, pageNumber),
      pageSize: safePageSize,
      totalCount: Math.max(0, totalCount),
      totalPages: Math.max(1, totalPages),
    },
  };
};

export const buildEmployeeReportParams = (
  filters: IEmployeeReportFilters,
  pageNumber: number,
  pageSize: number,
): IEmployeeReportParams => {
  const params: IEmployeeReportParams = {
    PageNumber: pageNumber,
    PageSize: pageSize,
  };

  if (filters.employeeId !== null) params.EmployeeId = filters.employeeId;

  const fromDate = dayToIsoBoundary(filters.dateRange?.from, "start");
  const toDate = dayToIsoBoundary(filters.dateRange?.to, "end");
  if (fromDate) params.FromDate = fromDate;
  if (toDate) params.ToDate = toDate;

  return params;
};

export const countEmployeeReportFilters = (
  filters: IEmployeeReportFilters,
): number => {
  let count = 0;
  if (filters.employeeId !== null) count++;
  if (filters.dateRange?.from || filters.dateRange?.to) count++;
  return count;
};
