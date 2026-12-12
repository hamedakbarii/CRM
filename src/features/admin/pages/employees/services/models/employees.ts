import { IPagination } from "@/shared/constants/types";
import { JobPosition } from "@/shared/constants/enums/jobPosition";
import { IEmployeePosition } from "./employee";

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
  positions: IEmployeePosition[];
  userId: number;
  status: boolean;
  permissions?: string[] | null;
  contentPermissions?: string[] | null;
}

interface IEnumOption {
  key: number;
  label: string;
}

export { IGetEmployeesParams, IGetEmployeesResponse, IEnumOption };
