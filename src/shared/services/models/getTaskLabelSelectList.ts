import { IPagination, ISelectListParams } from "@/shared/constants/types";

interface IGetTaskLabelSelectListParams extends ISelectListParams {
  TaskBoardId?: number;
}

interface IGetTaskLabelSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  color: string;
  createDate: string;
}

export { IGetTaskLabelSelectListParams, IGetTaskLabelSelectListResponse };
