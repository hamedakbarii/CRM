import { IPagination } from "@/shared/constants/types";

export interface IGetContractSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
}
