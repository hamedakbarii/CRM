import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface IEditEmployeeBody {
  id: number;
  position: JobPosition[];
  userId: number;
  phoneNumber: string;
  email: string;
  name: string;
  permissions: string[];
  contentPermissions?: string[] | null;
}
