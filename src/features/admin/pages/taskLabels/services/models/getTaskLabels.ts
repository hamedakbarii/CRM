import { IPagination } from "@/shared/constants/types";

interface IGetTaskLabelsParams {
  Q?: string;
  TaskBoardId?: number;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetTaskLabelsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  color: string;
  createDate: string;
}

export { IGetTaskLabelsParams, IGetTaskLabelsResponse };
