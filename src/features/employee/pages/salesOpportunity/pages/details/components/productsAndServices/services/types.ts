export interface IProformaFactor {
  accountingPersonId: number | null;
  description: string;
  termsAndConditions: string;
  settlementType: number;
  paymentMethod: number;
  shippingType: number;
  expireDate: string;
}

export interface ICreateTemporaryProformaFactor {
  opportunityId: number;
  items: [
    {
      stuffCategoryId: number;
      stuffCategoryName: string;
      stuffId: number;
      stuffName: string;
      stuffUnitType: string;
      count: number;
      amount: number;
      discountPercent: number;
      discount: number;
      valueAddedPercent: number;
      haveTax: boolean;
      totalAmount: number;
      description: string;
    },
  ];
}
