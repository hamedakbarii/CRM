import http from "@/app/config/intereptor";
import { ICreateTemporaryProformaFactor } from "./types";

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

const createProformaFactor = async (params: any, opportunityId: number) => {
  const res = await http.post(
    `V1/proforma_invoice/change_to_proforma_invoice/${opportunityId}`,
    params,
  );
  return res?.data;
};

const createTemporaryProformaInvoice = async (
  params: ICreateTemporaryProformaFactor,
) => {
  const res = await http.post(`V1/proforma_invoice/add_to_temp`, params);
  return res?.data;
};

const getTemporaryProformaInvoice = async (opportunityId: number) => {
  const res = await http.get(
    `V1/proforma_invoice/get_from_temp${opportunityId}`,
  );
  return res?.data;
};

const updateTemporaryProformaInvoice = async (
  tempProformaInvoiceId: number,
  params: any,
) => {
  const res = await http.put(
    `V1/proforma_invoice/update_temp/${tempProformaInvoiceId}`,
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
