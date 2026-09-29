import http from "@/app/config/intereptor";
import { AxiosRequestConfig } from "axios";
import toast from "react-hot-toast";
import { IResBase } from "@/app/config/intereptor/base";
import { IOpportunitySmsCalculation, ISendSmsToOpportunityBody } from "./types";

const getAllSalesOpportunity = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-opportunities", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getSalesOpportunityById = async (
  id,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get(`V1/sales-opportunities/${id}`, config);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const createSalesOpportunity = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.post("V1/sales-opportunities", params, config);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const updateSalesOpportunity = async (
  id: string | number,
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.put(`V1/sales-opportunities/${id}`, params, config);
    toast.success(res?.data?.data);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getSourcesSelectList = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-opportunities/sources", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getStagesSelectList = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-opportunities/stages", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getSalesOpportunityAccounts = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-opportunities_account", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const deleteOpportunity = async (
  id: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.delete(`V1/sales-opportunities/${id}`, config);
  return res?.data;
};

const returnToProspect = async (opportunityId: number) => {
  const res = await http.delete(
    `V1/sales-opportunities/${opportunityId}/return_to_prospect`,
  );
  return res?.data;
};

// contacts
const getOpportunityContacts = async (opportunityId: number) => {
  try {
    const res = await http.get(`V1/crm_contact/opportunity/${opportunityId}`);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const ReasonOfUnsuccessfulSales = async () => {
  const res = await http.get(`V1/reason_of_unsuccessful_sales`);
  return res?.data;
};

const exportToExcel = async (params?: {
  employeeId?: number | null;
  salesOpportunityStage?: number | null;
}): Promise<Blob> => {
  const res = await http.get(`V1/sales-opportunities/export_to_excel`, {
    params,
    responseType: "blob",
  });
  return res.data;
};

const sendSmsToOpportunity = async (
  body: ISendSmsToOpportunityBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>(
    "V1/sms/send_to_opportunity",
    body,
    config,
  );
  return res.data;
};

const calculateForOpportunity = async (
  body: ISendSmsToOpportunityBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IOpportunitySmsCalculation>>(
    "V1/sms/calculate_for_opportunity",
    body,
    config,
  );
  return res.data;
};

const getShippingTypes = async () => {
  const res = await http.get("V1/proforma_invoice/shipping_types");
  return res?.data;
};

export {
  getAllSalesOpportunity,
  createSalesOpportunity,
  getSalesOpportunityById,
  updateSalesOpportunity,
  getSourcesSelectList,
  getStagesSelectList,
  getSalesOpportunityAccounts,
  deleteOpportunity,
  // contacts
  getOpportunityContacts,
  returnToProspect,
  ReasonOfUnsuccessfulSales,
  exportToExcel,
  sendSmsToOpportunity,
  calculateForOpportunity,
  getShippingTypes,
};
