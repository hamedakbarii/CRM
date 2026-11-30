import http from "@/app/config/intereptor";

import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetUserDetailApiResponse,
  IGetUserDetailResponse,
  normalizeUserRoles,
} from "./models/accountServices";
import { IGetCustomersSelectListResponse } from "./models/customersSelectList";
import { IGetUsersSelectListResponse } from "./models/usersSelectList";
import { ISelectListParams, ISelectListResponse } from "../constants/types";
import { IGetProductsSelectListResponse } from "./models/productsSelectList";
import {
  IGetSupportContractSelectListParams,
  IGetSupportContractSelectListResponse,
} from "./models/supportContractSelectList";
import { IGetTaskBoardSelectListResponse } from "./models/getTaskBoardSelectList";
import {
  IGetEmployeeSelectListParams,
  IGetEmployeeSelectListResponse,
} from "./models/getEmployeeSelectList";
import { IGetProvinceSelectListResponse } from "./models/getProvinceSelectList";
import {
  IGetTaskLabelSelectListParams,
  IGetTaskLabelSelectListResponse,
} from "./models/getTaskLabelSelectList";
import { IGetContractSelectListResponse } from "./models/getContractSelectList";
import {
  IGetIranCitySelectListParams,
  IGetIranCitySelectListResponse,
} from "./models/getIranCitySelectList";
import { IGetCustomerActivitiesDateParams } from "./models/getCustomerActivitiesDate";
import { IGetCustomersParams } from "../modules/customers/services/models/getCustomers";
import {
  ICreateUserNotificationBody,
  IGetUserNotificationResponse,
} from "./models/userNotification";
import { IParsizTebProduct } from "./models/parsizTebProducts";

const getUserDetail = async (config?: AxiosRequestConfig) => {
  const res = await http.get<IResBase<IGetUserDetailApiResponse>>(
    "Account/GetDetails",
    config,
  );
  const response = res.data;

  return {
    ...response,
    data: response.data
      ? {
          ...response.data,
          userRoles: normalizeUserRoles(response.data.userRoles),
        }
      : null,
  } satisfies IResBase<IGetUserDetailResponse>;
};

const getCustomersSelectList = async (
  params: IGetCustomersParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomersSelectListResponse>>(
    "V1/Customer/SelectList",
    {
      ...config,
      params,
      paramsSerializer: {
        indexes: null,
      },
    },
  );
  return res.data;
};
const getCustomersSelectListNotPagination = async (
  params: IGetCustomersParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>(
    "V1/crm_contact/select_customer_list",
    {
      ...config,
      params,
      paramsSerializer: {
        indexes: null,
      },
    },
  );
  return res.data;
};
const getUsersSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetUsersSelectListResponse>>(
    "V1/Users/SelectList",
    {
      ...config,
      params,
    },
  );
  return res.data;
};

const getProductsSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetProductsSelectListResponse>>(
    "V1/Product/SelectList",
    {
      ...config,
      params,
    },
  );
  return res.data;
};

const getSupportContractSelectList = async (
  params: IGetSupportContractSelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetSupportContractSelectListResponse>>(
    "V1/ContractSupport/SelectList",
    {
      ...config,
      params,
    },
  );
  return res.data;
};

//
const getTasksSelectList = async (
  params: IGetCustomersParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomersSelectListResponse>>(
    "V1/Task/SelectList",
    {
      ...config,
      params,
      paramsSerializer: {
        indexes: null,
      },
    },
  );
  return res.data;
};

const getTaskBoardSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetTaskBoardSelectListResponse>>(
    "V1/TaskBoard/SelectList",
    { ...config, params },
  );
  return res.data;
};

const getEmployeeSelectList = async (
  params: IGetEmployeeSelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetEmployeeSelectListResponse>>(
    "V1/Employees/SelectList",
    { ...config, params },
  );
  return res.data;
};

const getProvinceSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetProvinceSelectListResponse>>(
    "V1/IranProvince/SelectList",
    { ...config, params },
  );
  return res.data;
};

const getTaskLabelSelectList = async (
  params: IGetTaskLabelSelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetTaskLabelSelectListResponse>>(
    "V1/TaskLabel/SelectList",
    { ...config, params },
  );
  return res.data;
};

const getContractSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetContractSelectListResponse>>(
    "V1/Contract/SelectList",
    { ...config, params },
  );
  return res.data;
};

const getIranCitySelectList = async (
  params: IGetIranCitySelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetIranCitySelectListResponse>>(
    "V1/IranCity/SelectList",
    { ...config, params },
  );
  return res.data;
};

const getCustomerActivitiesDate = async (
  params: IGetCustomerActivitiesDateParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<string[]>>(
    "V1/crm-activity/completion_times",
    { ...config, params },
  );
  return res.data;
};

const getGroupSelectList = async (
  params: ISelectListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<ISelectListResponse>>(
    "V1/Group/SelectList",
    { ...config, params },
  );
  return res.data;
};

const getUserNotification = async (config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetUserNotificationResponse>>(
    "V1/UserNotification",
    { ...config },
  );
  return res.data;
};

const getUserNotificationById = async (
  id: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetUserNotificationResponse>>(
    `/V1/UserNotification/${id}`,
    { ...config },
  );
  return res.data;
};

const createUserNotification = async (
  data: ICreateUserNotificationBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<any>>("V1/UserNotification", data, {
    ...config,
  });
  return res.data;
};

const getPositionsInOrganization = async ({
  signal,
}: {
  signal?: AbortSignal;
}) => {
  const res = await http.get(`V1/share/positions_in_organization`, { signal });
  return res?.data;
};

const getActivityByReminder = async () => {
  const res = await http.get(`V1/crm-activity/gat_activity_by_reminder`);
  return res?.data;
};

const getParsizTebProducts = async (config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IParsizTebProduct[]>>(
    "V1/Customer/parsiz_teb_prodcts",
    { ...config },
  );
  return res.data;
};

export {
  getParsizTebProducts,
  getUserDetail,
  getCustomersSelectList,
  getUsersSelectList,
  getProductsSelectList,
  getSupportContractSelectList,
  getTaskBoardSelectList,
  getEmployeeSelectList,
  getProvinceSelectList,
  getTaskLabelSelectList,
  getContractSelectList,
  getIranCitySelectList,
  getCustomerActivitiesDate,
  getGroupSelectList,
  getUserNotification,
  getUserNotificationById,
  getCustomersSelectListNotPagination,
  createUserNotification,
  getTasksSelectList,
  getPositionsInOrganization,
  getActivityByReminder,
};
