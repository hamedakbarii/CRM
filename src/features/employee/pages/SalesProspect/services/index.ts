import { AxiosRequestConfig } from "axios";
import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { IGetSalesProspectResponse } from "./types";
import { ISelectListParams } from "@/shared/constants/types";
import { IGetEmployeeSelectListParams } from "@/shared/services/models/getEmployeeSelectList";
import toast from "react-hot-toast";

const getAllSalesProspect = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetSalesProspectResponse>>(
    "V1/SalesProspect",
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
    "V1/SalesProspect",
    body,
    config,
  );
  return res.data;
};

const getSalesProspectById = async (id: number) => {
  const res = await http.get(`V1/SalesProspect/${id}`);
  return res.data;
};

const updateSalesProspect = async (
  id: number,
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<IGetSalesProspectResponse>>(
    `V1/SalesProspect/${id}`,
    body,
    config,
  );
  return res.data;
};

const addSalesProspectActivity = async (
  id: number,
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    `V1/SalesProspect/AddActivity`,
    { salesProspectId: id, ...(body ?? {}) },
    config,
  );
  return res.data;
};

const addSalesProspectNote = async (
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    `V1/SalesProspect/AddNote`,
    body,
    config,
  );
  return res.data;
};

const getSalesProspectSourceSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/SalesProspect/Sources", {
    ...config,
    params,
  });
  return res.data;
};

const getSalesProspectStatusSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/SalesProspect/Status", {
    ...config,
    params,
  });
  return res.data;
};

const getSalesProspectRanksSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/SalesProspect/Ranks", {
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
    const res = await http.get("V1/SalesProspect/ActivityStatus", {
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
    const res = await http.get("V1/SalesProspect/ActivityTypes", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const deleteSalesProps = async (
  id,
  params: IGetEmployeeSelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.delete(`V1/SalesProspect/${id}`, {
      ...config,
      params,
    });
    toast(res?.data);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export {
  getAllSalesProspect,
  createSalesProspect,
  getSalesProspectById,
  updateSalesProspect,
  addSalesProspectActivity,
  addSalesProspectNote,
  getSalesProspectSourceSelectList,
  getSalesProspectStatusSelectList,
  getSalesProspectRanksSelectList,
  getActivityStatus,
  getActivityTypes,
  deleteSalesProps,
};
