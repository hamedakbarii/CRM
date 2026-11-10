import { AxiosRequestConfig } from "axios";
import {
  ICustomerLoginResponse,
  ILoginBody,
  ILoginResponse,
} from "./models/login";
import { IResBase } from "@/app/config/intereptor/base";
import http from "@/app/config/intereptor";

const Login = async (body: ILoginBody, config?: AxiosRequestConfig<any>) => {
  const res = await http.post<IResBase<ILoginResponse>>("Account/Login", body, {
    ...config,
  });
  return res.data;
};

const customerLogin = async (
  token: ILoginResponse["jwtToken"],
  config?: AxiosRequestConfig,
) => {
  const res = await http.get<IResBase<ICustomerLoginResponse>>(
    "Account/customer_login",
    {
      ...config,
      headers: {
        ...config?.headers,
        Authorization: `Bearer ${token.token}`,
      },
    },
  );
  return res.data;
};

const getTeanantDetails = async (tenantId: number) => {
  type TenantTokenResponse =
    | ILoginResponse["jwtToken"]
    | { jwtToken: ILoginResponse["jwtToken"] }
    | { jwtToke: ILoginResponse["jwtToken"] }
    | {
        data?: {
          jwtToke?: ILoginResponse["jwtToken"];
          jwtToken?: ILoginResponse["jwtToken"];
        };
      };

  const res = await http.get<IResBase<TenantTokenResponse>>(
    `Account/select_tenant/${tenantId}`,
  );
  const tenantData = res.data.data;

  if (!tenantData) return null;

  if ("jwtToke" in tenantData && tenantData.jwtToke) return tenantData.jwtToke;
  if ("jwtToken" in tenantData && tenantData.jwtToken)
    return tenantData.jwtToken;

  if ("data" in tenantData && tenantData.data) {
    const nested = tenantData.data;
    if (nested.jwtToke) return nested.jwtToke;
    if (nested.jwtToken) return nested.jwtToken;
  }

  return tenantData as ILoginResponse["jwtToken"] | null;
};

const getAllTenants = async () => {
  const res = await http.get(`V1/tenant`);
  return res?.data;
};

const superAdminLogin = async (tenantId: number) => {
  const res = await http.get(`Account/super_admin_login/${tenantId}`);
  return res?.data;
};

export {
  Login,
  customerLogin,
  getTeanantDetails,
  getAllTenants,
  superAdminLogin,
};
