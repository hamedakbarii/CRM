import { IPagination } from "@/shared/constants/types";

interface IGetTaskCommentsParams {
  Q?: string;

  PageNumber?: number;
  PageSize?: number;
}

interface IGetTaskCommentsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  taskId: number;
  employeeId: number;
  content: string;
}

export { IGetTaskCommentsParams, IGetTaskCommentsResponse };
