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
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomerContactsResponse>>(
    "V1/crm_contact/get_all_for_customer",
    { ...config, params },
  );
  return res.data;
};

const getCustomerContact = async (
  contactId: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomerContactResponse>>(
    `V1/crm_contact/${contactId}`,
    config,
  );
  return res.data;
};

const createCustomerContact = async (
  body: ICreateCustomerContactBody,
  customerId: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>(
    `V1/crm_contact/for_customer/${customerId}`,
    body,
    config,
  );
  return res.data;
};

const editCustomerContact = async (
  body: IEditCustomerContactBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/crm_contact/${body.id}`,
    body,
    config,
  );
  return res.data;
};

const deleteCustomerContact = async (
  contactId: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/crm_contact/${contactId}`,
    config,
  );
  return res.data;
};

const toggleCustomerContact = async (
  id: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/CustomerContact/${id}/Toggle`,
    config,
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
