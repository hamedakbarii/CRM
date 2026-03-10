import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface IGetEmployeeResponse {
  employeeId: number;
  employeeName: string;
  position: JobPosition[];
  userId: number;
  email: string | null;
  phoneNumber: string | null;
}
