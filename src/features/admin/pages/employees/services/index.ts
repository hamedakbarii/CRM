import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetEmployeesParams, IGetEmployeesResponse } from "./models/employees";
import { IGetEmployeeResponse } from "./models/employee";
import { ICreateEmployeeBody } from "./models/createEmployee";
import { IEditEmployeeBody } from "./models/editEmployee";
import {
  IEnumOption,
} from "./models/employees";

const getEmployees = async (
  params: IGetEmployeesParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetEmployeesResponse>>("V1/Employees", {
    ...config,
    params,
  });

  return res.data;
};

const getEmployee = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetEmployeeResponse>>(
    `V1/Employees/${id}`,
    config,
  );

  return res.data;
};

const createEmployee = async (
  body: ICreateEmployeeBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>("V1/Employees", body, config);
  return res.data;
};

const editEmployee = async (
  body: IEditEmployeeBody,
  config?: AxiosRequestConfig,
) => {
  const res = await http.put<IResBase<null>>(`V1/Employees`, body, config);
  return res.data;
};

const deleteEmployee = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.delete<IResBase<null>>(`V1/Employees/${id}`, config);
  return res.data;
};

const toggleEmployeeStatus = async (
  id: number,
  config?: AxiosRequestConfig,
) => {
  try {
    const res = await http.put<IResBase<any>>(`V1/Employees/${id}/Toggle`, {
      ...config,
    });
    if (!res || res.data) return;
    return res.data;
  } catch (error) {
    console.log("the requsts has an error", error);
  }
};

const getPremissions = async () => {
  const res = await http.get("Account/employee_permissions");
  return res?.data;
};

const getUserRoleOptions = async (config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IEnumOption[]>>(
    "V1/Users/get-user-roles",
    config,
  );
  return res.data;
};

export {
  getEmployees,
  getEmployee,
  createEmployee,
  editEmployee,
  deleteEmployee,
  toggleEmployeeStatus,
  getPremissions,
  getUserRoleOptions,
};
