import { JobPosition } from "@/constants/enums/jobPosition";
import { IPagination } from "@/constants/types";

interface IGetEmployeesParams {
  Position?: JobPosition;
  Name?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetEmployeesResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  employeeId: number;
  employeeName: string;
  position: number;
  userId: number;
}

export { IGetEmployeesParams, IGetEmployeesResponse };
