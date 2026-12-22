import type { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

import {
  TaskStatus,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";
import type {
  ITaskReportParams,
  ITaskReportRecord,
} from "../../services";
import type { ReportBadgeTone } from "../components/reportBadge";
import { dayToIsoBoundary } from "./reportUtils";

export interface ITaskReportNormalized {
  id: number | string;
  raw: ITaskReportRecord;
  taskCode?: number | string;
  taskTitle?: string;
  employeeId?: number | string;
  employeeName?: string;
  startDate?: string | null;
  startTaskStatus?: number | string | null;
  endDate?: string | null;
  endTaskStatus?: number | string | null;
  time?: number | string | null;
  actualTime?: number | string | null;
  description?: string | null;
}

export interface ITaskReportPagination {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface ITaskReportsResult {
  list: ITaskReportNormalized[];
  pagination: ITaskReportPagination;
}

export interface ITaskReportFilters {
  taskCode: string;
  employeeId: number | null;
  startTaskStatus: TaskStatus | "";
  endTaskStatus: TaskStatus | "";
  dateRange: DayRange;
}

export const createEmptyTaskReportFilters = (): ITaskReportFilters => ({
  taskCode: "",
  employeeId: null,
  startTaskStatus: "",
  endTaskStatus: "",
  dateRange: { from: null, to: null },
});

export const taskStatusOptions = Object.values(TaskStatus)
  .filter((value): value is TaskStatus => typeof value === "number")
  .map((value) => ({
    value,
    label: TaskStatusLabel[value],
  }));

const pickValue = (record: ITaskReportRecord, keys: string[]) => {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return value;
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

const toTaskStatusValue = (
  value: any,
): number | string | null | undefined => {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/^\d+$/.test(trimmed)) return Number(trimmed);
    return trimmed;
  }
  if (typeof value === "object") {
    const nested = pickValue(value, ["key", "value", "id", "code"]);
    if (nested === undefined) return null;
    if (typeof nested === "number") return nested;
    if (typeof nested === "string" && /^\d+$/.test(nested.trim())) {
      return Number(nested);
    }
    return String(nested);
  }
  return undefined;
};

export const normalizeTaskReport = (
  record: ITaskReportRecord,
  index = 0,
): ITaskReportNormalized => {
  const id =
    pickValue(record, ["id", "taskReportId", "sprintId"]) ??
    record.taskCode ??
    `task-report-${index}`;

  return {
    id,
    raw: record,
    taskCode: pickValue(record, ["taskCode", "code"]),
    taskTitle: toStringValue(pickValue(record, ["taskTitle", "title"])),
    employeeId: pickValue(record, ["employeeId"]),
    employeeName: toStringValue(
      pickValue(record, ["employeeName", "employeeFullName"]),
    ),
    startDate:
      (pickValue(record, ["startDate", "startAt", "fromDate"]) as
        | string
        | null
        | undefined) ?? null,
    startTaskStatus: toTaskStatusValue(
      pickValue(record, ["startTaskStatus", "startStatus"]),
    ),
    endDate:
      (pickValue(record, ["endDate", "endAt", "toDate"]) as
        | string
        | null
        | undefined) ?? null,
    endTaskStatus: toTaskStatusValue(
      pickValue(record, ["endTaskStatus", "endStatus"]),
    ),
    time: pickValue(record, ["time"]),
    actualTime: pickValue(record, ["actualTime"]),
    description: toStringValue(
      pickValue(record, ["description", "note", "comment"]),
    ),
  };
};

const findTaskReportPayload = (payload: any) => {
  const candidates = [payload?.value, payload?.data, payload];
  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object") continue;
    for (const key of ["list", "items", "records", "results", "rows"]) {
      if (Array.isArray(candidate[key])) {
        return {
          list: candidate[key],
          pagination:
            candidate.pagination ??
            candidate.page ??
            candidate.pageInfo ??
            candidate.meta,
        };
      }
    }
  }
  return { list: [], pagination: undefined };
};

export const normalizeTaskReportsResponse = (
  payload: any,
  fallback: { pageNumber: number; pageSize: number },
): ITaskReportsResult => {
  const { list, pagination } = findTaskReportPayload(payload);
  const rawList = Array.isArray(list) ? list : [];

  const reports = rawList
    .filter((item) => item && typeof item === "object")
    .map((item, index) => normalizeTaskReport(item, index));

  const pageNumber =
    toNumber(
      pagination?.pageNumber ??
        pagination?.currentPage ??
        pagination?.page ??
        pagination?.pageNo,
    ) ?? fallback.pageNumber;
  const pageSize =
    toNumber(
      pagination?.pageSize ??
        pagination?.perPage ??
        pagination?.limit ??
        pagination?.size ??
        pagination?.take,
    ) ?? fallback.pageSize;
  const safePageSize = Math.max(1, pageSize);
  const totalCount =
    toNumber(
      pagination?.totalCount ??
        pagination?.totalItems ??
        pagination?.total ??
        pagination?.count,
    ) ?? reports.length;
  const totalPages =
    toNumber(
      pagination?.totalPages ??
        pagination?.pageCount ??
        pagination?.lastPage,
    ) ?? Math.max(1, Math.ceil(totalCount / safePageSize));

  return {
    list: reports,
    pagination: {
      pageNumber: Math.max(1, pageNumber),
      pageSize: safePageSize,
      totalCount: Math.max(0, totalCount),
      totalPages: Math.max(1, totalPages),
    },
  };
};

export const buildTaskReportParams = (
  filters: ITaskReportFilters,
  pageNumber: number,
  pageSize: number,
): ITaskReportParams => {
  const params: ITaskReportParams = {
    pageNumber,
    pageSize,
  };

  const taskCode = filters.taskCode.trim();
  if (taskCode) {
    params.TaskCode = /^\d+$/.test(taskCode) ? Number(taskCode) : taskCode;
  }
  if (filters.employeeId !== null) params.EmployeeId = filters.employeeId;
  if (filters.startTaskStatus !== "")
    params.StartTaskStatus = filters.startTaskStatus;
  if (filters.endTaskStatus !== "") params.EndTaskStatus = filters.endTaskStatus;

  const startAt = dayToIsoBoundary(filters.dateRange?.from, "start");
  const endAt = dayToIsoBoundary(filters.dateRange?.to, "end");
  if (startAt) params.StartAt = startAt;
  if (endAt) params.EndAt = endAt;

  return params;
};

export const countTaskReportFilters = (filters: ITaskReportFilters): number => {
  let count = 0;
  if (filters.taskCode.trim() !== "") count++;
  if (filters.employeeId !== null) count++;
  if (filters.startTaskStatus !== "") count++;
  if (filters.endTaskStatus !== "") count++;
  if (filters.dateRange?.from || filters.dateRange?.to) count++;
  return count;
};

export const getTaskStatusLabel = (
  value: number | string | null | undefined,
  explicitLabel?: string,
): string => {
  if (explicitLabel) return explicitLabel;
  if (value === undefined || value === null || value === "") return "-";

  if (typeof value === "number") {
    return TaskStatusLabel[value as TaskStatus] ?? String(value);
  }

  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) {
    const numeric = Number(trimmed);
    return TaskStatusLabel[numeric as TaskStatus] ?? trimmed;
  }
  return value;
};

export const getTaskStatusTone = (
  value: number | string | null | undefined,
): ReportBadgeTone => {
  const label = getTaskStatusLabel(value);
  if (label === TaskStatusLabel[TaskStatus.Completed]) return "emerald";
  if (label === TaskStatusLabel[TaskStatus.InProgress]) return "sky";
  if (label === TaskStatusLabel[TaskStatus.Incomplete]) return "amber";
  if (label === TaskStatusLabel[TaskStatus.NeedsToBeRevisedAgain])
    return "violet";
  if (label === TaskStatusLabel[TaskStatus.Deleted]) return "rose";
  if (label === TaskStatusLabel[TaskStatus.WaitForUpdate]) return "indigo";
  return "slate";
};
