import { IPagination } from "@/shared/constants/types";

interface IGetGroupsParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetGroupsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  description: string;
  status: boolean;
}

export { IGetGroupsParams, IGetGroupsResponse };
