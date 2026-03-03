import { IPagination } from "@/shared/constants/types";

export interface IGetTaskBoardSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
}
