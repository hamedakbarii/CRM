import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetCustomerContactsParams,
  IGetCustomerContactsResponse,
} from "./models/getCustomerContacts";
import { IGetCustomerContactResponse } from "./models/getCustomerContact";
import { ICreateCustomerContactBody } from "./models/createCustomerContact";
import { IEditCustomerContactBody } from "./models/editCustomerContact";

const getCustomerContacts = async (
  params: IGetCustomerContactsParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetCustomerContactsResponse>>(
    "V1/CustomerContact",
    { ...config, params }
  );
  return res.data;
};

const getCustomerContact = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetCustomerContactResponse>>(
    `V1/CustomerContact/${id}`,
    config
  );
  return res.data;
};

const createCustomerContact = async (
  body: ICreateCustomerContactBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>(
    "V1/CustomerContact",
    body,
    config
  );
  return res.data;
};

const editCustomerContact = async (
  body: IEditCustomerContactBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/CustomerContact/${body.id}`,
    body,
    config
  );
  return res.data;
};

const deleteCustomerContact = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/CustomerContact/${id}`,
    config
  );
  return res.data;
};

const toggleCustomerContact = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/CustomerContact/${id}/Toggle`,
    config
  );
  return res.data;
};

export {
  getCustomerContacts,
  getCustomerContact,
  createCustomerContact,
  editCustomerContact,
  deleteCustomerContact,
  toggleCustomerContact,
};
