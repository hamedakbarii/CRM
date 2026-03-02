import { IPagination } from "@/shared/constants/types";

interface IGetTasksParams {
  Q?: string;
  TaskBoardId?: number;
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
  description: string;
  priority: number;
  taskStatus: number;
  taskBoardName: string | null;
  taskBoardId: number;
  createDate: string;
  dueDate: string;
}

export { IGetTasksParams, IGetTasksResponse };
