import http from "@/app/config/intereptor";
import { ICreateTemporaryProformaFactor } from "./types";

const getCategoriesList = async () => {
  const res = await http.get(`V1/ware_house/material_group`);
  return res?.data;
};

const getMaterialsList = async (groupId?: number) => {
  const res = await http.get(`V1/ware_house/materials`, {
    params: groupId ? { groupId } : undefined,
  });
  return res?.data;
};

const createProformaFactor = async (params: any, opportunityId: number) => {
  const res = await http.post(
    `V1/accounting_invoice/change_to_proforma_invoice/${opportunityId}`,
    params,
  );
  return res?.data;
};

const createTemporaryProformaInvoice = async (
  params: ICreateTemporaryProformaFactor,
) => {
  const res = await http.post(`V1/accounting_invoice/add_to_temp`, params);
  return res?.data;
};

const getTemporaryProformaInvoice = async (opportunityId: number) => {
  const res = await http.get(
    `V1/accounting_invoice/get_from_temp${opportunityId}`,
  );
  return res?.data;
};

const getProformaFactorFile = async (
  proformaInvoiceId: number,
  config?: { signal?: AbortSignal },
) => {
  const res = await http.get(
    `V1/accounting_invoice/proforma-factor-file/${proformaInvoiceId}`,
    config,
  );
  return res?.data;
};

const updateTemporaryProformaInvoice = async (
  tempProformaInvoiceId: number,
  params: any,
) => {
  const res = await http.put(
    `V1/accounting_invoice/update_temp/${tempProformaInvoiceId}`,
    params,
  );
  return res?.data;
};

const getPaymentMethods = async () => {
  const res = await http.get(`V1/accounting_invoice/payment_method`);
  return res?.data;
};

const getSettlementTypes = async () => {
  const res = await http.get(`V1/accounting_invoice/settlement_types`);
  return res?.data;
};

// accounting party
const getAccountingParty = async () => {
  const res = await http.get(`V1/accounting_party`);
  return res?.data;
};

const createAccountingParty = async (params: any) => {
  const res = await http.post("V1/accounting_party", params);
  return res?.data;
};

const getBaseTypesSelectList = async ({ signal }: { signal?: AbortSignal }) => {
  const res = await http.get(`V1/accounting_party/base_types`, { signal });
  return res?.data;
};

const getSubTypesSelectList = async ({ signal }: { signal?: AbortSignal }) => {
  const res = await http.get(`V1/accounting_party/sub_types`, { signal });
  return res?.data;
};

const getCitiesSelectList = async ({ signal }: { signal?: AbortSignal }) => {
  const res = await http.get(`V1/accounting_party/cities`, { signal });
  return res?.data;
};

export {
  getCategoriesList,
  getMaterialsList,
  createProformaFactor,
  createTemporaryProformaInvoice,
  getTemporaryProformaInvoice,
  getProformaFactorFile,
  updateTemporaryProformaInvoice,
  getPaymentMethods,
  getSettlementTypes,
  getAccountingParty,
  createAccountingParty,
  getBaseTypesSelectList,
  getSubTypesSelectList,
  getCitiesSelectList,
};
