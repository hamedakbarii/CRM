interface IGetSupportContractResponse {
  id: number;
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
  description: string | null;
}

export { IGetSupportContractResponse };
