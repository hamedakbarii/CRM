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

const getSalesOpportunityById = async (
  id,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get(`V1/SalesOpportunity/${id}`, config);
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
    const res = await http.post("V1/SalesOpportunity", params, config);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const updateSalesOpportunity = async (id, config?: AxiosRequestConfig<any>) => {
  try {
    const res = await http.put(`V1/SalesOpportunity/${id}`, config);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getSourcesSelectList = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/SalesOpportunity/Sources", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getStagesSelectList = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/SalesOpportunity/Stages", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const addSalesOpportunityActivity = async (
  id,
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.post("V1/SalesOpportunity/AddActivity", id, {
      params,
      ...config,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getSalesOpportunityAccounts = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/OpportunityAccounts", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

export {
  getAllSalesOpportunity,
  createSalesOpportunity,
  getSalesOpportunityById,
  updateSalesOpportunity,
  getSourcesSelectList,
  getStagesSelectList,
  addSalesOpportunityActivity,
  getSalesOpportunityAccounts,
};
