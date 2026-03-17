import { IPagination } from "@/shared/constants/types";

interface IGetTaskCommentsParams {
  Q?: string;
  TaskId?: number;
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
  employee: {
    id: number;
    fullname: string;
    picture: string | null;
  };
  content: string;
  createDate: string;
}

export { IGetTaskCommentsParams, IGetTaskCommentsResponse };
