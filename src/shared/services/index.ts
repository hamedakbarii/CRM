import http from "@/app/config/intereptor";

import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetUserDetailResponse } from "./models/accountServices";
import {
  IGetCustomersSelectListParams,
  IGetCustomersSelectListResponse,
} from "./models/customersSelectList";

const getUserDetail = async (config?: AxiosRequestConfig) => {
  const res = await http.get<IResBase<IGetUserDetailResponse>>(
    "Account/GetDetails",
    config
  );
  return res.data;
};

const getCustomersSelectList = async (
  params: IGetCustomersSelectListParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetCustomersSelectListResponse>>(
    "V1/Customer/SelectList",
    {
      ...config,
      params,
    }
  );
  return res.data;
};

export { getUserDetail, getCustomersSelectList };
