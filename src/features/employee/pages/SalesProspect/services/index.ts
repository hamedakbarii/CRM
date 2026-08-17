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

const getSalesProspectPrefixSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/sales-prospect/prefix", {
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

const updateSalesProspectActivity = async (
  prospectId: number,
  activityId: number,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.put(
      `V1/sales-prospect/${prospectId}/activities/${activityId}`,
      config,
    );
    return res?.data;
  } catch (e) {
    console.log(e);
  }
};

const addSalesProspectActivity = async (
  id: number,
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    `V1/sales-prospect/AddActivity?id=${id}`,
    { salesProspectId: id, ...(body ?? {}) },
    config,
  );
  return res.data;
};

const convertToOpportunity = async (prospectId: number) => {
  try {
    const res = await http.post(
      `V1/sales-prospect/transfer-to-opportunity?prospectId=${prospectId}`,
    );
    toast.success(res?.data?.data);
    console.log(res?.data?.data[0]);

    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

// Activity

const deleteActivity = async (prospectId: number, activityId: number) => {
  try {
    const res = await http.delete(
      `V1/sales-prospect/${prospectId}/activities/${activityId}`,
    );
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
  getSalesProspectPrefixSelectList,
  getActivityStatus,
  getActivityTypes,
  deleteSalesProps,
  updateSalesProspectActivity,
  convertToOpportunity,
  deleteActivity,
};
