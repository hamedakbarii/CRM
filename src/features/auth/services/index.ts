import { AxiosRequestConfig } from "axios";
import { ILoginBody, ILoginResponse } from "./models/login";
import { IResBase } from "@/config/intereptor/base";
import http from "@/config/intereptor";

const Login = async (body: ILoginBody, config?: AxiosRequestConfig<any>) => {
  const res = await http.post<IResBase<ILoginResponse>>("Account/Login", body, {
    ...config,
  });
  return res.data;
};

export { Login };
