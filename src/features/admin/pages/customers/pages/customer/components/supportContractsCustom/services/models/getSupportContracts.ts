import { IPagination } from "@/shared/constants/types";

interface IGetSupportContractsParams {
  Q?: string;
  CustomerId: number;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetSupportContractsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  description: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  contract: {
    id: number;
    name: string;
    description: string;
  };
  customerId: number;
  customerFullName: string;
  productId: number;
  productName: string;
}

export { IGetSupportContractsParams, IGetSupportContractsResponse };
