import http from "@/app/config/intereptor";
import { AxiosRequestConfig } from "axios";

const getAllAccounts = async (
  params: any,
  config?: AxiosRequestConfig<any>,
) => {
  try {
    const res = await http.get("V1/sales-opportunities_account", {
      params,
      ...config,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const createAccount = async (params: any, config?: AxiosRequestConfig<any>) => {
  try {
    const res = await http.post("V1/sales-opportunities_account", params, {
      ...config,
    });
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const deleteAccount = async (id: number, { signal }) => {
  try {
    const res = await http.delete(
      `V1/sales-opportunities_account/${id}`,
      signal,
    );
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getAccountById = async (id: number) => {
  try {
    const res = await http.get(`V1/sales-opportunities_account/${id}`);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const updateAccount = async (id: number, params: any) => {
  try {
    const res = await http.put(`V1/sales-opportunities_account/${id}`, params);
    return res?.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export {
  getAllAccounts,
  createAccount,
  deleteAccount,
  updateAccount,
  getAccountById,
};
