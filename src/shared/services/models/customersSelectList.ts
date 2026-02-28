import { IPagination } from "@/shared/constants/types";

interface IGetCustomersSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  picture: string | null;
}

export { IGetCustomersSelectListResponse };
