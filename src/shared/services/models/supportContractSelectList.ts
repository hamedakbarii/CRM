import { IPagination, ISelectListParams } from "@/shared/constants/types";

interface IGetSupportContractSelectListParams extends ISelectListParams {
  CustomerId?: number;
}

interface IGetSupportContractSelectListResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  contractSupportId: number;
  contractId: number;
  contractName: string;
  customerName: string
}

export {
  IGetSupportContractSelectListParams,
  IGetSupportContractSelectListResponse,
};
