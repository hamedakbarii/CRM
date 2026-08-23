import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { IGetSalesProspectResponse } from "@/features/employee/pages/SalesProspect/services/types";
import { AxiosRequestConfig } from "axios";

const getProspectActivities = async (prospectId: number) => {
  try {
    const res = await http.get(
      `V1/crm-activity/gat_all_by_prospect/${prospectId}`,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getProspectActivityById = async (activityId: number) => {
  try {
    const res = await http.get(`V1/crm-activity/${activityId}`);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const addSalesProspectActivity = async (
  prospectId: number,
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    `V1/crm-activity/add_for_prospect/${prospectId}`,
    { salesProspectId: prospectId, ...(body ?? {}) },
    config,
  );
  return res.data;
};

const deleteActivity = async (activityId: number) => {
  try {
    const res = await http.delete(`V1/crm-activity/${activityId}`);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const updateSalesProspectActivity = async (activityId: number, body?: any) => {
  try {
    const res = await http.put(`/V1/crm-activity/${activityId}`, body);
    return res?.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

export {
  getProspectActivities,
  getProspectActivityById,
  addSalesProspectActivity,
  deleteActivity,
  updateSalesProspectActivity,
};
