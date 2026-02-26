export interface ICreateSupportContractBody {
  description?: string;
  startDate: string;
  endDate: string;
  contractId: number;
  customerId: number;
  productId: number;
}
