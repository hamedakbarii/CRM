import http from "@/config/intereptor";

import { IResBase } from "@/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetUserDetailResponse } from "./models/accountServices";

const getUserDetail = async (config?: AxiosRequestConfig) => {
  const res = await http.get<IResBase<IGetUserDetailResponse>>(
    "Account/GetDetails",
    config
  );
  return res.data;
};

export { getUserDetail };
