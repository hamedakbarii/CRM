import { JobPosition } from "@/shared/constants/enums/jobPosition";

// ─── Permission ───────────────────────────────────────────────
export interface IPermission {
  code: string;
  title: string;
}

// ─── Permission Category ──────────────────────────────────────
export interface IPermissions {
  categoryKey: string;
  categoryTitle: string;
  permissions: IPermission[];
}

// ─── Position ─────────────────────────────────────────────────
export interface IEmployeePosition {
  key: JobPosition;
  label: string;
}

// ─── Employee Response ────────────────────────────────────────
export interface IGetEmployeeResponse {
  employeeId: number;
  employeeName: string;
  position: IEmployeePosition[];
  userId: number;
  email: string | null;
  phoneNumber: string | null;
  permissions: string[];
  contentPermissions?: string[] | null;
}
