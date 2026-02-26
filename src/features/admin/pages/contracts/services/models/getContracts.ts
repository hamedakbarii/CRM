import { IPagination } from "@/shared/constants/types";

interface IGetContractsParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetContractsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  name: string;
  description: string;
}

export { IGetContractsParams, IGetContractsResponse };
