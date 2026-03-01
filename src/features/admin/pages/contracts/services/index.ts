import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetContractsParams,
  IGetContractsResponse,
} from "./models/getContracts";
import { ICreateContractBody } from "./models/createContract";
import { IEditContractBody } from "./models/editContract";
import { IGetContractResponse } from "./models/getContract";

const getContracts = async (
  params: IGetContractsParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetContractsResponse>>("V1/Contract", {
    ...config,
    params,
  });

  return res.data;
};

const getContract = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetContractResponse>>(
    `V1/Contract/${id}`,
    config
  );

  return res.data;
};

const createContract = async (
  body: ICreateContractBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>("V1/Contract", body, config);
  return res.data;
};

const editContract = async (
  body: IEditContractBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Contract/${body.id}`,
    body,
    config
  );
  return res.data;
};

const deleteContract = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.delete<IResBase<null>>(`V1/Contract/${id}`, config);
  return res.data;
};

export {
  getContracts,
  getContract,
  createContract,
  editContract,
  deleteContract,
};
