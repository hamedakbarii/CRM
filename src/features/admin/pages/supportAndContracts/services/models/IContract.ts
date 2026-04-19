// features/admin/pages/supportAndContracts/services/models/IContract.ts
export interface IContract {
  contractId: number;
  id: number;
  description: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  customerId: number;
  productId: number;
  // customerFullName: string;
  productName: string;
  contractName: string;
  status: boolean;
}

export interface IContractsResponse {
  list: IContract[];
  pagination: {
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
}

export interface IGetContractsParams {
  Q?: string;
  CustomerId?: number;
  PageNumber?: number;
  PageSize?: number;
}