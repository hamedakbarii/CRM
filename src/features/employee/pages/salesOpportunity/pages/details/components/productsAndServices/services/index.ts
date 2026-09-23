import http from "@/app/config/intereptor";

interface IProformaFactor {
  customerUserId: number;
  registerDate: string;
  description: string;
  settlementType: number;
  paymentMethod: number;
  proformaInvoiceDetails: {
    materialId: number;
    serviceDetailId: number;
    unitPrice: number;
    count: number;
    discount: number;
    description: string;
  }[];
}

const getCategoriesList = async () => {
  const res = await http.get(`V1/ware_house/material_group`);
  return res?.data;
};

const getMaterialsList = async (groupId: number) => {
  const res = await http.get(`V1/ware_house/materials/${groupId}`);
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
) => {
  const res = await http.put(
    `V1/temporary_proforma_invoice/${tempProformaInvoiceId}`,
  );
  return res?.data;
};

export {
  getCategoriesList,
  getMaterialsList,
  createProformaFactor,
  createTemporaryProformaInvoice,
  getTemporaryProformaInvoice,
  updateTemporaryProformaInvoice,
};
