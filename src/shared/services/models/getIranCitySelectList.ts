import { IPagination, ISelectListParams } from "@/shared/constants/types";

interface IGetIranCitySelectListParams extends ISelectListParams {
  ProvinceId?: number;
}

interface IGetIranCitySelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  provinceId: number;
  provinceName: string;
}

export { IGetIranCitySelectListParams, IGetIranCitySelectListResponse };
