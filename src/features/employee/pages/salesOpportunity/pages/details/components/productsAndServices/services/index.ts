import http from "@/app/config/intereptor";

export interface IProformaFactor {
  customerUserId: number;
  registerDate: string;
  description: string;
  settlementType: number;
  paymentMethod: number;
  termsAndConditions: string;
  shippingType: number;
  expireDate: string;
  proformaFactorDetails: {
    id: number;
    unitPrice: number;
    count: number;
    valueAddedPrecent: number;
    discount: number;
    description: string;
  }[];
}

const getCategoriesList = async () => {
  const res = await http.get(`V1/ware_house/material_group`);
  return res?.data;
};

const getMaterialsList = async (id?: number) => {
  const res = await http.get(`V1/ware_house/materials`, {
    params: id ? { id } : undefined,
  });
  return res?.data;
};

const createProformaFactor = async (params: IProformaFactor) => {
  const res = await http.post(
    `V1/proforma_invoice/create_proforma_invoice`,
    params,
  );
  return res?.data;
};

const createTemporaryProformaInvoice = async (params: any) => {
  const res = await http.post(`V1/temporary_proforma_invoice`, params);
  return res?.data;
};

const getTemporaryProformaInvoice = async (opportunityId: number) => {
  const res = await http.get(`V1/temporary_proforma_invoice/${opportunityId}`);
  return res?.data;
};

const updateTemporaryProformaInvoice = async (
  tempProformaInvoiceId: number,
  params: any,
) => {
  const res = await http.put(
    `V1/temporary_proforma_invoice/${tempProformaInvoiceId}`,
    params,
  );
  return res?.data;
};

const getPaymentMethods = async () => {
  const res = await http.get(`V1/proforma_invoice/payment_method`);
  return res?.data;
};

const getSettlementTypes = async () => {
  const res = await http.get(`V1/proforma_invoice/settlement_types`);
  return res?.data;
};

export {
  getCategoriesList,
  getMaterialsList,
  createProformaFactor,
  createTemporaryProformaInvoice,
  getTemporaryProformaInvoice,
  updateTemporaryProformaInvoice,
  getPaymentMethods,
  getSettlementTypes,
};
