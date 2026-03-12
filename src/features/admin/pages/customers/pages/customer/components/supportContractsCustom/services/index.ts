import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetSupportContractsParams,
  IGetSupportContractsResponse,
} from "./models/getSupportContracts";
import { ICreateSupportContractBody } from "./models/createSupportContract";
import { IEditSupportContractBody } from "./models/editSupportContract";
import { IGetSupportContractResponse } from "./models/getSupportContract";

const getSupportContracts = async (
  params: IGetSupportContractsParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetSupportContractsResponse>>(
    "V1/ContractSupport",
    {
      ...config,
      params,
    }
  );

  return res.data;
};

const getSupportContract = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetSupportContractResponse>>(
    `V1/ContractSupport/${id}`,
    config
  );

  return res.data;
};

const createSupportContract = async (
  body: ICreateSupportContractBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>(
    "V1/ContractSupport",
    body,
    config
  );
  return res.data;
};

const editSupportContract = async (
  body: IEditSupportContractBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/ContractSupport/${body.id}`,
    body,
    config
  );
  return res.data;
};

const deleteSupportContract = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/ContractSupport/${id}`,
    config
  );
  return res.data;
};

export {
  getSupportContracts,
  getSupportContract,
  createSupportContract,
  editSupportContract,
  deleteSupportContract,
};
