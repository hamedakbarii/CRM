import { IPagination } from "@/shared/constants/types";

export interface IGetTaskLabelSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  color: string;
  createDate: string;
}
