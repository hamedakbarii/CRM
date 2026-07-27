import { AxiosRequestConfig } from "axios";
import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { IGetSalesProspectResponse } from "./types";

const getAllSalesProspect = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetSalesProspectResponse>>(
    "V1/SalesProspect",
    {
      ...config,
      params,
    },
  );

  return res.data;
};

const createSalesProspect = async (
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    "V1/SalesProspect",
    body,
    config,
  );
  return res.data;
};

const getSalesProspectById = async (id: number) => {
  const res = await http.get(`V1/SalesProspect/${id}`);
  return res.data;
};

const updateSalesProspect = async (
  id: number,
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<IGetSalesProspectResponse>>(
    `V1/SalesProspect/${id}`,
    body,
    config,
  );
  return res.data;
};

const addSalesProspectActivity = async (
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    `V1/SalesProspect/AddActivity`,
    body,
    config,
  );
  return res.data;
};

const addSalesProspectNote = async (
  body: any,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<IGetSalesProspectResponse>>(
    `V1/SalesProspect/AddNote`,
    body,
    config,
  );
  return res.data;
};

export {
  getAllSalesProspect,
  createSalesProspect,
  getSalesProspectById,
  updateSalesProspect,
  addSalesProspectActivity,
  addSalesProspectNote,
};
