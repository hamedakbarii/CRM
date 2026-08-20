import http from "@/app/config/intereptor";
import { AxiosRequestConfig } from "axios";
import toast from "react-hot-toast";

const getAllSalesOpportunity = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-opportunities", {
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
    const res = await http.get(`V1/sales-opportunities/${id}`, config);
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
    const res = await http.post("V1/sales-opportunities", params, config);
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const updateSalesOpportunity = async (id, config?: AxiosRequestConfig<any>) => {
  try {
    const res = await http.put(`V1/sales-opportunities/${id}`, config);
    toast.success(res?.data?.data);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getSourcesSelectList = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-opportunities/sources", {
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
    const res = await http.get("V1/sales-opportunities/stages", {
      ...config,
      params,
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
    const res = await http.get("V1/sales-opportunities_account", {
      ...config,
      params,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

// activity
const addSalesOpportunityActivity = async (
  salesOpportunityId: number,
  params: any,
) => {
  try {
    const res = await http.post(
      `V1/sales-opportunities/${salesOpportunityId}/activities`,
      params,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
  }
};

const getOpportunityActivities = async (salesOpportunityId: number) => {
  try {
    const res = await http.get(
      `V1/sales-opportunities/${salesOpportunityId}/activities`,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

// contacts
const getOpportunityContacts = async (salesOpportunityId: number) => {
  try {
    const res = await http.get(
      `V1/sales-opportunities/${salesOpportunityId}/contacts`,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export {
  getAllSalesOpportunity,
  createSalesOpportunity,
  getSalesOpportunityById,
  updateSalesOpportunity,
  getSourcesSelectList,
  getStagesSelectList,
  getSalesOpportunityAccounts,
  // activities
  addSalesOpportunityActivity,
  getOpportunityActivities,
  // contacts
  getOpportunityContacts,
};
