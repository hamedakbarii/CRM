import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetCustomerNotesParams,
  IGetCustomerNotesResponse,
} from "./models/getCustomerNotes";
import { ICreateCustomerNoteBody } from "./models/createCustomerNote";
import { IEditCustomerNoteBody } from "./models/editCustomerNote";
import { IGetCustomerNoteResponse } from "./models/getCustomerNote";

const getCustomerNotes = async (
  params: IGetCustomerNotesParams,
  customerId: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomerNotesResponse>>(
    `V1/crm_note/get_all_by_customer/${customerId}`,
    {
      ...config,
      params,
    },
  );

  return res.data;
};

const getCustomerNote = async (
  id: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetCustomerNoteResponse>>(
    `V1/CustomerNote/${id}`,
    config,
  );
  return res.data;
};

const createCustomerNote = async (
  body: ICreateCustomerNoteBody,
  customerId: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>(
    `V1/crm_note/add_for_customer/${customerId}`,
    body,
    config,
  );
  return res.data;
};

const editCustomerNote = async (
  body: IEditCustomerNoteBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/CustomerNote/${body.id}`,
    body,
    config,
  );
  return res.data;
};

const deleteCustomerNote = async (
  id: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/CustomerNote/${id}`,
    config,
  );
  return res.data;
};

export {
  getCustomerNotes,
  getCustomerNote,
  createCustomerNote,
  editCustomerNote,
  deleteCustomerNote,
};
