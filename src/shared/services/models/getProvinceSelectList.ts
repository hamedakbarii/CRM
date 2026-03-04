import { IPagination } from "@/shared/constants/types";

export interface IGetProvinceSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  cities: {
    id: number;
    name: string;
  }[];
}
