import { JobPosition } from "@/shared/constants/enums/jobPosition";
import { IPagination, ISelectListParams } from "@/shared/constants/types";

interface IGetEmployeeSelectListParams extends ISelectListParams {
  Position?: JobPosition;
}

interface IGetEmployeeSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  employeeId: number;
  employeeName: string;
  position: number;
  userId: number;
}

export { IGetEmployeeSelectListParams, IGetEmployeeSelectListResponse };
