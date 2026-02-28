import { IPagination } from "@/shared/constants/types";

interface IGetTicketsParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetTicketsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  title: string;
  description: string;
}

export { IGetTicketsParams, IGetTicketsResponse };
