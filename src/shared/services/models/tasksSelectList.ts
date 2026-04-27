import { IPagination } from "@/shared/constants/types";

interface IGetTasksSelectListResponse {
  list: TaskListItem[];
  pagination: IPagination;
}

interface TaskListItem {
  id: number;
  name: string;
  picture: string | null;
  title: string;
  projectName: string;
  icon: string;
}

export { IGetTasksSelectListResponse };
