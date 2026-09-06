import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetCustomerActivitiesParams,
  IGetCustomerActivitiesResponse,
} from "./models/getCustomerActivities";
import { ICreateCustomerActivityBody } from "./models/createCustomerActivity";
import { IEditCustomerActivityBody } from "./models/editCustomerActivity";
import { IGetCustomerActivityResponse } from "./models/getCustomerActivity";

const getCustomerActivities = async (
  params: IGetCustomerActivitiesParams,
  customerId: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomerActivitiesResponse>>(
    `V1/crm-activity/gat_all_by_customer/${customerId}`,
    {
      ...config,
      params,
    },
  );

  return res.data;
};

const getActivityList = async (params: IGetCustomerActivitiesParams) => {
  const res = await http.get<IResBase<IGetCustomerActivitiesResponse>>(
    "V1/crm-activity/report",
    { params },
  );
  return res?.data;
};

const getCustomerActivity = async (
  id: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomerActivityResponse>>(
    `V1/CustomerActivity/${id}`,
    config,
  );
  return res.data;
};

const createCustomerActivity = async (
  customerId: number | undefined,
  body: ICreateCustomerActivityBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>(
    `V1/crm-activity/add_for_customer/${customerId}`,
    body,
    config,
  );
  return res.data;
};

const editCustomerActivity = async (
  body: IEditCustomerActivityBody,
  activityId: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/crm-activity/${activityId}`,
    body,
    config,
  );
  return res.data;
};

const deleteCustomerActivity = async (
  activityId: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/crm-activity/${activityId}`,
    config,
  );
  return res.data;
};

export {
  getCustomerActivities,
  getCustomerActivity,
  createCustomerActivity,
  editCustomerActivity,
  deleteCustomerActivity,
  getActivityList,
};
