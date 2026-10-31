import { IPagination } from "@/shared/constants/types";

interface IGetTasksSelectListResponse {
  list: TaskListItem[];
  pagination: IPagination;
}

interface TaskListItem {
  code: any;
  id: number;
  title: string;
  taskStatus: number;
  type: number;
  employeeName: string;
  creatorName: string;
}

export { IGetTasksSelectListResponse };
