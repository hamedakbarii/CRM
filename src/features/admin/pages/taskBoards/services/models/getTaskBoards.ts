import { IPagination } from "@/shared/constants/types";

interface IGetTaskBoardsParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetTaskBoardsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  description: string;
  createDate: string;
}

export { IGetTaskBoardsParams, IGetTaskBoardsResponse };
