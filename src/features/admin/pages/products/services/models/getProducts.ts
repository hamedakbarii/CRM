import { IPagination } from "@/shared/constants/types";

interface IGetProductsParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetProductsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  description: string;
  code: string;
  price: number;
}

export { IGetProductsParams, IGetProductsResponse };
