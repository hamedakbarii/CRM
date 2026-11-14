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

export interface IEditEmployeeBody {
  id: number;
  position: JobPosition[];
  userId: number;
  phoneNumber: string;
  email: string;
  name: string;
  permissions: IPermissions[];
}
