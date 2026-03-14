interface IGetSupportContractResponse {
  id: number;
  description: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  customerId: number;
  productId: number;
  productName: string;
  customerName: string;
  status: boolean;
}

export { IGetSupportContractResponse };
