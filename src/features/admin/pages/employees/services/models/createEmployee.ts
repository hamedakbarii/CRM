import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface ICreateEmployeeBody {
  userId: number;
  position: JobPosition;
  phoneNumber: string;
  email: string;
}
