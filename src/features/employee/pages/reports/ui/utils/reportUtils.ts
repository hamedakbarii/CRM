import type {
  Day,
  DayRange,
} from "@hassanmojab/react-modern-calendar-datepicker";
import moment from "jalali-moment";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import type {
  BackupEnumValue,
  IBackupReportParams,
  IBackupReportRecord,
} from "../../services";

export type ReportEnumValue = BackupEnumValue;

export interface IBackupReportNormalized {
  id?: number | string;
  raw: IBackupReportRecord;
  createDate?: string;
  description?: string;
  creatorId?: number | string;
  creatorName?: string;
  employeeId?: number | string;
  employeeName?: string;
  productId?: number | string;
  productName?: string;
  backupType?: ReportEnumValue;
  backupTypeLabel?: string;
  backupLocationType?: ReportEnumValue;
  backupLocationTypeLabel?: string;
  backupStatusType?: ReportEnumValue;
  backupStatusTypeLabel?: string;
}

export interface IBackupReportPagination {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface IBackupReportsResult {
  list: IBackupReportNormalized[];
  pagination: IBackupReportPagination;
}

export interface IEnumOption {
  value: ReportEnumValue;
  label: string;
}

export interface IReportEnumCatalog {
  backupTypes: IEnumOption[];
  backupLocations: IEnumOption[];
  backupStatuses: IEnumOption[];
}

export const EMPTY_REPORT_ENUM_CATALOG: IReportEnumCatalog = {
  backupTypes: [],
  backupLocations: [],
  backupStatuses: [],
};

export interface IReportFilters {
  creatorId: number | null;
  employeeId: number | null;
  productId: number | null;
  backupType: ReportEnumValue | "";
  backupLocationType: ReportEnumValue | "";
  backupStatusType: ReportEnumValue | "";
  dateRange: DayRange;
}

export const createEmptyReportFilters = (): IReportFilters => ({
  creatorId: null,
  employeeId: null,
  productId: null,
  backupType: "",
  backupLocationType: "",
  backupStatusType: "",
  dateRange: { from: null, to: null },
});

// ─── Low level helpers ──────────────────────────────────────

const getByKeys = (
  record: Record<string, any> | undefined | null,
  keys: string[],
): any => {
  if (!record || typeof record !== "object") return undefined;

  let lowerMap: Record<string, any> | null = null;

  for (const key of keys) {
    const direct = record[key];
    if (direct !== undefined && direct !== null && direct !== "") {
      return direct;
    }

    if (!lowerMap) {
      lowerMap = {};
      for (const [k, v] of Object.entries(record)) {
        lowerMap[k.toLowerCase()] = v;
      }
    }

    const value = lowerMap[key.toLowerCase()];
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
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

const extractName = (value: any): string | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (typeof value === "object") {
    const nested = getByKeys(value, [
      "fullname",
      "fullName",
      "name",
      "title",
      "employeeName",
      "displayName",
      "label",
    ]);
    if (typeof nested === "string" && nested.trim()) return nested;
    if (typeof nested === "number") return String(nested);
  }
  return undefined;
};

const extractDate = (value: any): string | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" || typeof value === "number") return String(value);
  return undefined;
};

const extractEnum = (
  record: IBackupReportRecord,
  valueKeys: string[],
  labelKeys: string[],
): { value?: ReportEnumValue; label?: string } => {
  const rawValue = getByKeys(record, valueKeys);
  const explicitLabel = extractName(getByKeys(record, labelKeys));

  let value: ReportEnumValue | undefined;
  let label = explicitLabel;

  if (rawValue && typeof rawValue === "object") {
    const objValue = getByKeys(rawValue, [
      "id",
      "value",
      "code",
      "key",
      "type",
      "enumValue",
    ]);
    const objLabel = extractName(
      getByKeys(rawValue, [
        "name",
        "title",
        "label",
        "titleFa",
        "displayName",
        "description",
      ]),
    );
    value = toEnumValue(objValue);
    if (!label && objLabel) label = objLabel;
  } else {
    value = toEnumValue(rawValue);
  }

  if (!label && typeof value === "string" && !/^-?\d+$/.test(value)) {
    label = value;
  }

  return { value, label };
};

// ─── Normalization ──────────────────────────────────────────

export const normalizeBackupReport = (
  record: IBackupReportRecord,
): IBackupReportNormalized => {
  const backupType = extractEnum(
    record,
    ["backupType", "type", "backupKind"],
    ["backupTypeName", "backupTypeTitle", "backupTypeLabel", "typeName", "typeTitle"],
  );
  const backupLocationType = extractEnum(
    record,
    ["backupLocationType", "locationType", "backupLocation", "location"],
    [
      "backupLocationTypeName",
      "backupLocationTypeTitle",
      "backupLocationTypeLabel",
      "backupLocationName",
      "locationName",
      "locationTypeName",
    ],
  );
  const backupStatusType = extractEnum(
    record,
    ["backupStatusType", "statusType", "backupStatus", "status"],
    [
      "backupStatusTypeName",
      "backupStatusTypeTitle",
      "backupStatusTypeLabel",
      "backupStatusName",
      "statusName",
      "statusTitle",
    ],
  );

  const descriptionValue = getByKeys(record, [
    "description",
    "descriptions",
    "note",
    "comment",
  ]);

  return {
    id: toId(
      getByKeys(record, ["id", "backupReportId", "reportId", "backupId"]),
    ),
    raw: record,
    createDate: extractDate(
      getByKeys(record, [
        "createDate",
        "createdDate",
        "createdAt",
        "insertDate",
        "backupDate",
        "date",
      ]),
    ),
    description:
      descriptionValue === undefined ? undefined : String(descriptionValue),
    creatorId: toId(
      getByKeys(record, ["creatorId", "createdById", "createdByUserId"]),
    ),
    creatorName: extractName(
      getByKeys(record, [
        "creatorName",
        "createdByName",
        "creator",
        "createdBy",
        "userName",
        "user",
        "insertedBy",
        "registeredBy",
      ]),
    ),
    employeeId: toId(getByKeys(record, ["employeeId"])),
    employeeName: extractName(
      getByKeys(record, ["employeeName", "employeeFullName", "employee"]),
    ),
    productId: toId(getByKeys(record, ["productId"])),
    productName: extractName(
      getByKeys(record, ["productName", "productTitle", "product"]),
    ),
    backupType: backupType.value,
    backupTypeLabel: backupType.label,
    backupLocationType: backupLocationType.value,
    backupLocationTypeLabel: backupLocationType.label,
    backupStatusType: backupStatusType.value,
    backupStatusTypeLabel: backupStatusType.label,
  };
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

const findList = (
  node: any,
  depth = 0,
): { list: any[]; pagination: any } => {
  if (!node || depth > 3) return { list: [], pagination: undefined };
  if (Array.isArray(node)) return { list: node, pagination: undefined };
  if (typeof node !== "object") return { list: [], pagination: undefined };

  for (const key of ["list", "items", "records", "results", "rows"]) {
    if (Array.isArray(node[key])) {
      return {
        list: node[key],
        pagination:
          node.pagination ?? node.page ?? node.pageInfo ?? node.meta,
      };
    }
  }

  for (const key of ["data", "result"]) {
    if (node[key] && typeof node[key] === "object") {
      const inner = findList(node[key], depth + 1);
      if (
        inner.list.length ||
        Array.isArray(node[key]) ||
        inner.pagination !== undefined
      ) {
        return {
          list: inner.list,
          pagination:
            inner.pagination ?? node.pagination ?? node.page ?? node.meta,
        };
      }
    }
  }

  return { list: [], pagination: node.pagination ?? node.page ?? node.meta };
};

export const normalizeReportsResponse = (
  payload: any,
  fallback: { pageNumber: number; pageSize: number },
): IBackupReportsResult => {
  const { list, pagination } = findList(payload);
  const rawList = Array.isArray(list) ? list : [];

  const reports = rawList
    .filter((item) => item && typeof item === "object")
    .map((item) => normalizeBackupReport(item));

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

// ─── Enum catalog ───────────────────────────────────────────

export const getEnumFallbackLabel = (value: ReportEnumValue) =>
  `کد ${toPersianDigits(String(value))}`;

const sortEnumOptions = (options: IEnumOption[]) =>
  [...options].sort((a, b) => {
    const aNum = Number(a.value);
    const bNum = Number(b.value);
    if (Number.isFinite(aNum) && Number.isFinite(bNum)) return aNum - bNum;
    return String(a.label).localeCompare(String(b.label), "fa");
  });

const mergeEnumOptions = (
  prevOptions: IEnumOption[],
  reports: IBackupReportNormalized[],
  valueSelector: (report: IBackupReportNormalized) => ReportEnumValue | undefined,
  labelSelector: (report: IBackupReportNormalized) => string | undefined,
): IEnumOption[] => {
  const map = new Map<string, IEnumOption>();
  prevOptions.forEach((option) => map.set(String(option.value), option));

  reports.forEach((report) => {
    const value = valueSelector(report);
    if (value === undefined) return;

    const key = String(value);
    const explicitLabel = labelSelector(report);
    const fallbackLabel =
      typeof value === "string" && !/^-?\d+$/.test(value)
        ? value
        : getEnumFallbackLabel(value);
    const label = explicitLabel || fallbackLabel;

    const existing = map.get(key);
    if (!existing) {
      map.set(key, { value, label });
      return;
    }

    const existingIsFallback =
      existing.label === getEnumFallbackLabel(existing.value);
    if (explicitLabel && existingIsFallback) {
      map.set(key, { value, label: explicitLabel });
    }
  });

  return sortEnumOptions(Array.from(map.values()));
};

export const mergeReportEnumCatalog = (
  prev: IReportEnumCatalog,
  reports: IBackupReportNormalized[],
): IReportEnumCatalog => ({
  backupTypes: mergeEnumOptions(
    prev.backupTypes,
    reports,
    (r) => r.backupType,
    (r) => r.backupTypeLabel,
  ),
  backupLocations: mergeEnumOptions(
    prev.backupLocations,
    reports,
    (r) => r.backupLocationType,
    (r) => r.backupLocationTypeLabel,
  ),
  backupStatuses: mergeEnumOptions(
    prev.backupStatuses,
    reports,
    (r) => r.backupStatusType,
    (r) => r.backupStatusTypeLabel,
  ),
});

export const getEnumLabel = (
  value: ReportEnumValue | undefined,
  explicitLabel: string | undefined,
  options: IEnumOption[],
): string => {
  if (explicitLabel) return explicitLabel;
  if (value === undefined || value === null || value === "") return "-";

  const found = options.find(
    (option) => String(option.value) === String(value),
  );
  if (found) return found.label;

  if (typeof value === "string" && !/^-?\d+$/.test(value)) return value;
  return getEnumFallbackLabel(value);
};

// ─── Filters ────────────────────────────────────────────────

export const dayToIsoBoundary = (
  day: Day | null | undefined,
  boundary: "start" | "end",
): string | undefined => {
  if (!day) return undefined;

  const m = moment(`${day.year}/${day.month}/${day.day}`, "jYYYY/jM/jD");
  if (!m.isValid()) return undefined;

  return (boundary === "start" ? m.startOf("day") : m.endOf("day")).toISOString();
};

export const buildBackupReportParams = (
  filters: IReportFilters,
  pageNumber: number,
  pageSize: number,
): IBackupReportParams => {
  const params: IBackupReportParams = {
    PageNumber: pageNumber,
    PageSize: pageSize,
  };

  if (filters.creatorId !== null) params.CreatorId = filters.creatorId;
  if (filters.employeeId !== null) params.EmployeeId = filters.employeeId;
  if (filters.productId !== null) params.ProductId = filters.productId;
  if (filters.backupType !== "") params.BackupType = filters.backupType;
  if (filters.backupLocationType !== "")
    params.BackupLocationType = filters.backupLocationType;
  if (filters.backupStatusType !== "")
    params.BackupStatusType = filters.backupStatusType;

  const fromDate = dayToIsoBoundary(filters.dateRange?.from, "start");
  const toDate = dayToIsoBoundary(filters.dateRange?.to, "end");
  if (fromDate) params.FromDate = fromDate;
  if (toDate) params.ToDate = toDate;

  return params;
};

export const countActiveFilters = (filters: IReportFilters): number => {
  let count = 0;
  if (filters.creatorId !== null) count++;
  if (filters.employeeId !== null) count++;
  if (filters.productId !== null) count++;
  if (filters.backupType !== "") count++;
  if (filters.backupLocationType !== "") count++;
  if (filters.backupStatusType !== "") count++;
  if (filters.dateRange?.from || filters.dateRange?.to) count++;
  return count;
};

export const getStatusTone = (
  label: string | undefined,
): "emerald" | "rose" | "amber" | "sky" => {
  const value = (label ?? "").toLowerCase();
  if (/(موفق|تایید|تأیید|کامل|فعال|success|completed|done|active)/.test(value)) {
    return "emerald";
  }
  if (/(ناموفق|خطا|شکست|رد|غیرفعال|fail|error|rejected|canceled|cancelled)/.test(value)) {
    return "rose";
  }
  if (/(انتظار|در حال|pending|progress|processing|waiting)/.test(value)) {
    return "amber";
  }
  return "sky";
};
