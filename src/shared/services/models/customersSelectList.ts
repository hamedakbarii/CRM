import { IPagination } from "@/shared/constants/types";

interface IGetCustomersSelectListParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetCustomersSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  picture: string | null;
}

export { IGetCustomersSelectListParams, IGetCustomersSelectListResponse };
