import { IPagination } from "@/shared/constants/types";

interface IGetTaskBoardContributersParams {
  Q?: string;
  TaskBoardId?: number;
  EmployeeId?: number;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetTaskBoardContributersResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  taskBoardId: number;
  taskBoardName: string;
  employeeId: number;
  employeeName: string;
  createDate: string;
}

export { IGetTaskBoardContributersParams, IGetTaskBoardContributersResponse };
