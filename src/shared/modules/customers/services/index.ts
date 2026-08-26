import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetCustomersParams,
  IGetCustomersResponse,
} from "./models/getCustomers";
import { ICreateCustomerBody } from "./models/createCustomer";
import { IEditCustomerBody } from "./models/editCustomer";
import { IGetCustomerResponse } from "./models/getCustomer";
import { ISendSmsToCustomersBody } from "./models/sendSmsToCustomers";
import { IGetLicensesResponse } from "./models/getCustomerLicence";
import { IGetProductModules } from "./models/productModule";
import {
  IGetInvoiceResponse,
  IGetInvoicesParams,
} from "./models/getCustomerInvoices";

const getCustomers = async (
  params: IGetCustomersParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomersResponse>>("V1/Customer", {
    ...config,
    params,
    paramsSerializer: {
      indexes: null,
    },
  });

  return res.data;
};

const getCustomer = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetCustomerResponse>>(
    `V1/Customer/${id}`,
    config,
  );

  return res.data;
};

const createCustomer = async (
  body: ICreateCustomerBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>("V1/Customer", body, config);
  return res.data;
};

const editCustomer = async (
  body: IEditCustomerBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Customer/${body.id}`,
    body,
    config,
  );
  return res.data;
};

const editProduct = async (
  bodyOrId: any,
  bodyOrConfig?: any,
  config?: AxiosRequestConfig<any>,
) => {
  const isLegacySignature =
    typeof bodyOrId === "number" || typeof bodyOrId === "string";

  const body = isLegacySignature
    ? { id: bodyOrId, ...(bodyOrConfig ?? {}) }
    : bodyOrId;

  const requestConfig = isLegacySignature
    ? (config ?? bodyOrConfig)
    : bodyOrConfig;

  const resolvedId = body?.customerId ?? body?.id ?? body?.products?.[0]?.id;

  const res = await http.put<IResBase<null>>(
    `V1/CustomerParsizTeb/ParsizTeb/${resolvedId}`,
    body,
    requestConfig,
  );
  return res.data;
};

const toggleCustomer = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.put<IResBase<null>>(
    `V1/Customer/${id}/Toggle`,
    config,
  );
  return res.data;
};

const sendSmsToCustomers = async (
  body: ISendSmsToCustomersBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>(
    "V1/sms/send_to_customer",
    body,
    config,
  );
  return res.data;
};
const getLicenses = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetLicensesResponse>>(
    `V1/Customer/${id}/License`,
    { ...config },
  );
  return res.data;
};
const getInvoices = async (
  params: IGetInvoicesParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetInvoiceResponse>>(`V1/Invoice/`, {
    ...config,
    params,
  });
  return res.data;
};

const getProductModules = async (config: AxiosRequestConfig) => {
  const res = await http.get<IResBase<IGetProductModules>>(
    "V1/ProductModules/SelectList",
    { ...config },
  );
  return res.data;
};

const getSmsData = async (params: any) => {
  const res = await http.post<IResBase<any>>(
    "V1/sms/calculate_for_customer",
    params,
  );
  return res?.data;
};

export {
  getCustomers,
  getCustomer,
  createCustomer,
  editCustomer,
  toggleCustomer,
  sendSmsToCustomers,
  getLicenses,
  getProductModules,
  getInvoices,
  editProduct,
  getSmsData,
};
