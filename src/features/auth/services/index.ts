import { AxiosRequestConfig } from "axios";
import { ILoginBody, ILoginResponse } from "./models/login";
import { IResBase } from "@/app/config/intereptor/base";
import http from "@/app/config/intereptor";

const Login = async (body: ILoginBody, config?: AxiosRequestConfig<any>) => {
  const res = await http.post<IResBase<ILoginResponse>>("Account/Login", body, {
    ...config,
  });
  return res.data;
};

const getTeanantDetails = async (tenantId: number) => {
  type TenantTokenResponse =
    | ILoginResponse["jwtToken"]
    | { jwtToken: ILoginResponse["jwtToken"] }
    | { jwtToke: ILoginResponse["jwtToken"] };

  const res = await http.get<IResBase<TenantTokenResponse>>(
    `Account/select_tenant/${tenantId}`,
  );
  const tenantData = res.data.data;

  if (!tenantData) return null;

  if ("jwtToke" in tenantData) return tenantData.jwtToke;
  if ("jwtToken" in tenantData) return tenantData.jwtToken;

  return tenantData;
};

export { Login, getTeanantDetails };
