import type { AxiosRequestConfig } from "axios";

import http from "@/app/config/intereptor";

export interface IFactorsListParams {
  IsPayed: boolean;
}

const getFactorsList = async (
  params: IFactorsListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get("V1/accounting_invoice/sale-factors", {
    ...config,
    params,
  });
  return res?.data;
};

const getPreFactorsList = async () => {
  const res = await http.get("V1/accounting_invoice/proforma-factors");
  return res?.data;
};

export { getFactorsList, getPreFactorsList };
