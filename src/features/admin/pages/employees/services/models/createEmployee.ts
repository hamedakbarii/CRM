import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface ICreateEmployeeBody {
  position: JobPosition;
  name: string;
  userId: number;
}
