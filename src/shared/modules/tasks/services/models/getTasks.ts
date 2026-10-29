import { OrderBy } from "@/shared/constants/enums/orderBy";
import { OrderTypes } from "@/shared/constants/enums/orderTypes";
import { Priority } from "@/shared/constants/enums/priority";
import { TaskStatus } from "@/shared/constants/enums/taskStatus";
import { TaskTypes } from "@/shared/constants/enums/taskType";
import { IPagination } from "@/shared/constants/types";

interface IGetTasksParams {
  CreateDate?: string;
  UpdateDate?: string;
  Q?: string;
  TaskBoardId?: number;
  TaskId?: number;
  FromDueDate?: string;
  UpToDueDate?: string;
  FromCreateDate?: string;
  UpToCreateDate?: string;
  CreatedByIds?: number[];
  TaskStatus?: TaskStatus[];
  Type?: TaskTypes[];
  Priority?: Priority[];
  OrderBy?: OrderBy;
  OrderType?: OrderTypes;
  EmployeeIds?: number[];
  CustomerIds?: number[];
  LabelIds?: number[];
  PageNumber?: number;
  PageSize?: number;
  IsReviewed?: boolean;
}

interface IGetTasksResponse {
  list: IList[];
  pagination: IPagination;
  extraData: {
    totalTasks: number;
    completed: number;
    deleted: number;
    incomplete: number;
    inProgress: number;
    needsToBeRevisedAgain: number;
    pending: number;
    waitForUpdate: number;
  };
}

interface IList {
  code: any;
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
  type: TaskTypes;
}

export { IGetTasksParams, IGetTasksResponse };
