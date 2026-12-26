import type {
  Day,
  DayRange,
} from "@hassanmojab/react-modern-calendar-datepicker";
import moment from "jalali-moment";

import type { IDailyReportParams } from "../../services";

export type ReportEnumValue = number | string;

export interface IDailyReportBackup {
  id?: number | string;
  createDate?: string;
  productId?: number | string;
  productName?: string;
  backupType?: ReportEnumValue;
  backupLocationType?: ReportEnumValue;
  backupStatusType?: ReportEnumValue;
}

export interface IDailyReportDoneTask {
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

export interface IDailyReportTransferTask extends IDailyReportDoneTask {
  employeeId?: number | string;
  employeeName?: string;
  reasonForTransfer?: string | null;
}

export interface IDailyReportDetail {
  backupReports: IDailyReportBackup[];
  doneTaskReports: IDailyReportDoneTask[];
  transferTaskReports: IDailyReportTransferTask[];
  createdAt?: string;
  updateAt?: string;
}

export interface IDailyReportSummary {
  key: string;
  id?: number | string;
  createAt?: string;
  employeeId?: number | string;
  employeeName?: string;
  reportStatus?: ReportEnumValue;
  reportStatusLabel?: string;
  backupReportCount: number;
  taskReportCount: number;
}

export interface IDailyReportPagination {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface IDailyReportsResult {
  list: IDailyReportSummary[];
  pagination: IDailyReportPagination;
}

export interface IDailyReportFilters {
  employeeId: number | null;
  reportStatus: ReportEnumValue | "";
  dateRange: DayRange;
}

export type DailyReportListMode = "employee" | "admin";

export const DAILY_REPORT_CREATE_PATH = "/reports/new";
export const DAILY_REPORT_CREATED_EVENT = "daily-report-created";

export const createEmptyDailyReportFilters = (): IDailyReportFilters => ({
  employeeId: null,
  reportStatus: "",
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
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  return undefined;
};

const normalizeBackupReport = (record: any): IDailyReportBackup => {
  const product = pickValue(record, ["product", "productName", "productTitle"]);
  const productName =
    typeof product === "object" && product
      ? toStringValue(pickValue(product, ["name", "title", "label"]))
      : toStringValue(product);
  const productId =
    typeof product === "object" && product
      ? toId(pickValue(product, ["id"]))
      : toId(pickValue(record, ["productId"]));

  return {
    id: toId(pickValue(record, ["id", "backupReportId"])),
    createDate: toDateString(
      pickValue(record, ["createDate", "createdAt", "date"]),
    ),
    productId,
    productName,
    backupType: toEnumValue(pickValue(record, ["backupType"])),
    backupLocationType: toEnumValue(
      pickValue(record, ["backupLocationType"]),
    ),
    backupStatusType: toEnumValue(pickValue(record, ["backupStatusType"])),
  };
};

const normalizeTaskReport = (record: any): IDailyReportDoneTask => ({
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
): IDailyReportTransferTask => {
  const employee = pickValue(record, ["employee", "receiverEmployee"]);

  return {
    ...normalizeTaskReport(record),
    employeeId:
      typeof employee === "object" && employee
        ? toId(pickValue(employee, ["id"]))
        : toId(pickValue(record, ["employeeId"])),
    employeeName:
      typeof employee === "object" && employee
        ? toStringValue(pickValue(employee, ["name", "fullName", "title"]))
        : toStringValue(pickValue(record, ["employeeName"])),
    reasonForTransfer: toStringValue(
      pickValue(record, ["reasonForTransfer", "reason", "transferReason"]),
    ),
  };
};

export const normalizeDailyReportSummary = (
  record: any,
  index: number,
): IDailyReportSummary => {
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

  return {
    key: id !== undefined ? `report-${id}` : `report-${index}`,
    id,
    createAt: toDateString(pickValue(record, ["createAt", "createdAt"])),
    employeeId,
    employeeName,
    reportStatus: toEnumValue(pickValue(record, ["reportStatus"])),
    reportStatusLabel: toStringValue(pickValue(record, ["reportStatusLabel"])),
    backupReportCount:
      toNumber(pickValue(record, ["backupReportCount"])) ?? 0,
    taskReportCount: toNumber(pickValue(record, ["taskReportCount"])) ?? 0,
  };
};

export const normalizeDailyReportsResponse = (
  payload: any,
  fallback: { pageNumber: number; pageSize: number },
): IDailyReportsResult => {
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
    .map((item: any, index: number) => normalizeDailyReportSummary(item, index));

  const pageNumber =
    toNumber(
      pagination?.pageNumber ?? pagination?.currentPage ?? pagination?.page,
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

export const normalizeDailyReportDetail = (
  payload: any,
): IDailyReportDetail => {
  const container =
    payload?.value ??
    payload?.data?.value ??
    payload?.data ??
    payload ??
    {};

  const backupReports = Array.isArray(container?.backupReports)
    ? container.backupReports
        .filter((item: any) => item && typeof item === "object")
        .map(normalizeBackupReport)
    : [];
  const doneTaskReports = Array.isArray(container?.doneTaskReports)
    ? container.doneTaskReports
        .filter((item: any) => item && typeof item === "object")
        .map(normalizeTaskReport)
    : [];
  const transferTaskReports = Array.isArray(container?.transferTaskReports)
    ? container.transferTaskReports
        .filter((item: any) => item && typeof item === "object")
        .map(normalizeTransferTaskReport)
    : [];

  return {
    backupReports,
    doneTaskReports,
    transferTaskReports,
    createdAt: toDateString(
      pickValue(container, ["createdAt", "createDate", "createAt"]),
    ),
    updateAt: toDateString(pickValue(container, ["updateAt", "updatedAt"])),
  };
};

const dayToDateString = (day: Day | null | undefined): string | undefined => {
  if (!day) return undefined;

  const m = moment(`${day.year}/${day.month}/${day.day}`, "jYYYY/jM/jD");
  if (!m.isValid()) return undefined;

  return m.format("YYYY-MM-DD");
};

export const buildDailyReportParams = (
  filters: IDailyReportFilters,
  pageNumber: number,
  pageSize: number,
  mode: DailyReportListMode,
): IDailyReportParams => {
  const params: IDailyReportParams = {
    PageNumber: pageNumber,
    PageSize: pageSize,
  };

  if (mode === "admin" && filters.employeeId !== null) {
    params.EmployeeId = filters.employeeId;
  }

  if (mode === "employee" && filters.reportStatus !== "") {
    const numericStatus = Number(filters.reportStatus);
    if (Number.isFinite(numericStatus)) {
      params.ReportStatus = numericStatus;
    }
  }

  const fromDate = dayToDateString(filters.dateRange?.from);
  const toDate = dayToDateString(filters.dateRange?.to);
  if (fromDate) params.FromDate = fromDate;
  if (toDate) params.ToDate = toDate;

  return params;
};

export const countDailyReportFilters = (
  filters: IDailyReportFilters,
  mode: DailyReportListMode,
): number => {
  let count = 0;
  if (mode === "admin" && filters.employeeId !== null) count++;
  if (mode === "employee" && filters.reportStatus !== "") count++;
  if (filters.dateRange?.from || filters.dateRange?.to) count++;
  return count;
};
