interface IGetProductsResponse {
  id: number;
  name: string;
  description: string;
  code: string;
  status: boolean;
  categoryName: string;
  type: string;
  discounts: [];
}

export { IGetProductsResponse };
