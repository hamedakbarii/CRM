import http from "@/app/config/intereptor";
import { AxiosRequestConfig } from "axios";

const getAllSalesOpportunity = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/SalesOpportunity", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const createSalesOpportunity = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.post("/api/V1/SalesOpportunity", {
      params,
      config,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export { getAllSalesOpportunity, createSalesOpportunity };
