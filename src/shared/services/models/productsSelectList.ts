import { IPagination } from "@/shared/constants/types";

interface IGetProductsSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
}

export { IGetProductsSelectListResponse };
