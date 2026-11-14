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

// ─── Employee Response ────────────────────────────────────────
export interface IGetEmployeeResponse {
  employeeId: number;
  employeeName: string;
  position: JobPosition[];
  userId: number;
  email: string | null;
  phoneNumber: string | null;
  permissions: IPermissions[];
}
