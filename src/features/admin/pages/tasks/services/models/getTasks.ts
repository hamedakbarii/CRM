import { Priority } from "@/shared/constants/enums/priority";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";
import { IPagination } from "@/shared/constants/types";

interface IGetTasksParams {
  CreateDate?: string;
  Q?: string;
  TaskBoardId?: number;
  TaskId?: number;
  DueDate?: string;
  CreatedById?: number;
  TaskStatus?: TaskStatus;
  Priority?: Priority;
  EmployeeId?: number;
  CustomerIds?: number[];
  LabelIds?: number[];
  PageNumber?: number;
  PageSize?: number;
}

interface IGetTasksResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  title: string;
  priority: Priority;
  taskStatus: TaskStatus;
  taskBoardName: string;
  taskBoardId: number;
  createDate: string;
  dueDate: string | null;
  employeeId: number;
  employeeName: string;
  lables: {
    id: number;
    name: string;
  }[];
  customerName: string[];
  creatorName: string;
  isReviewed: boolean;
  isTested: boolean;
}

export { IGetTasksParams, IGetTasksResponse };
