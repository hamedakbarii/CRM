import { AxiosRequestConfig } from "axios";
import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import {
  IGetSalesProspectResponse,
  IProspectSmsCalculation,
  ISendSmsToProspectBody,
  ISmartLeadResponse,
} from "./types";
import { ISelectListParams } from "@/shared/constants/types";
import { IGetEmployeeSelectListParams } from "@/shared/services/models/getEmployeeSelectList";
import toast from "react-hot-toast";

const getAllSalesProspect = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetSalesProspectResponse>>(
    "V1/sales-prospect",
    {
      ...config,
      params,
    },
  );

  return res.data;
};

const createSalesProspect = async (
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    "V1/sales-prospect",
    body,
    config,
  );
  return res.data;
};

const getSalesProspectById = async (id: number) => {
  const res = await http.get(`V1/sales-prospect/${id}`);
  return res.data;
};

const updateSalesProspect = async (
  id: number,
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<IGetSalesProspectResponse>>(
    `V1/sales-prospect/${id}`,
    body,
    config,
  );
  return res.data;
};

const getSalesProspectSourceSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/sales-prospect/sources", {
    ...config,
    params,
  });
  return res.data;
};

const getSalesProspectStatusSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/sales-prospect/Status", {
    ...config,
    params,
  });
  return res.data;
};

const getSalesProspectRanksSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/sales-prospect/ranks", {
    ...config,
    params,
  });
  return res.data;
};

const getPrefixSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/share/prefix", {
    ...config,
    params,
  });

  return res.data;
};

const getActivityStatus = async (
  params: IGetEmployeeSelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-prospect/ActivityStatus", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getActivityTypes = async (
  params: IGetEmployeeSelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-prospect/ActivityTypes", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const deleteSalesProps = async (
  id: number,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.delete<IResBase<null>>(
      `V1/sales-prospect/${id}`,
      config,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const convertToOpportunity = async (prospectId: number) => {
  try {
    const res = await http.post(
      `V1/sales-prospect/transfer-to-opportunity/${prospectId}`,
    );
    toast.success(res?.data?.data);
    console.log(res?.data?.data[0]);

    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

// Note
const addSalesProspectNote = async (
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    `V1/sales-prospect/AddNote`,
    body,
    config,
  );
  return res.data;
};

const exportToExcel = async (params?: {
  employeeId?: number | null;
}): Promise<Blob> => {
  const res = await http.get(`V1/sales-prospect/export_to_excel`, {
    params,
    responseType: "blob",
  });
  return res.data;
};

const sendSmsToProspect = async (
  body: ISendSmsToProspectBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>(
    "V1/sms/send_to_prospect",
    body,
    config,
  );
  return res.data;
};

const calculateForProspect = async (
  body: ISendSmsToProspectBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IProspectSmsCalculation>>(
    "V1/sms/calculate_for_prospect",
    body,
    config,
  );
  return res.data;
};

const getCreateProspectReason = async (
  params?: {
    Q?: string;
    PageNumber?: number;
    PageSize?: number;
  },
  { signal }: { signal?: AbortSignal } = {},
) => {
  const res = await http.get(`V1/sales-prospect/create-reason`, {
    params,
    signal,
  });
  return res?.data;
};

// TODO: confirm parsizProductUniqueId source and final query params/response mapping.
const getSmartLeadPatients = async (
  parsizProductUniqueId: string | number,
  params?: { PageNumber?: number; PageSize?: number; Q?: string },
  { signal }: { signal?: AbortSignal } = {},
) => {
  const res = await http.get<IResBase<ISmartLeadResponse>>(
    `V1/parsiz-patient/get-by-filter/${parsizProductUniqueId}`,
    { params, signal },
  );
  return res?.data;
};

export {
  getAllSalesProspect,
  createSalesProspect,
  getSalesProspectById,
  updateSalesProspect,
  addSalesProspectNote,
  getSalesProspectSourceSelectList,
  getSalesProspectStatusSelectList,
  getSalesProspectRanksSelectList,
  getPrefixSelectList,
  getActivityStatus,
  getActivityTypes,
  deleteSalesProps,
  convertToOpportunity,
  exportToExcel,
  sendSmsToProspect,
  calculateForProspect,
  getCreateProspectReason,
  getSmartLeadPatients,
};
