import { IPagination } from "@/shared/constants/types";

export interface IGetIranCitySelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  provinceId: number;
  provinceName: string;
}
