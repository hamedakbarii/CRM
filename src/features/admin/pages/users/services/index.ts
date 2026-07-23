import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetUsersParams, IGetUsersResponse } from "./models/getUsers";
import { IGetUserResponse } from "./models/getUser";
import { ICreateUserBody } from "./models/createUser";
import { IEditUserBody } from "./models/editUser";

const getUsers = async (
  params: IGetUsersParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetUsersResponse>>("V1/Users", {
    ...config,
    params,
  });

  return res.data;
};

const getUser = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetUserResponse>>(
    `V1/Users/${id}`,
    config,
  );
  return res.data;
};

const createUser = async (
  body: ICreateUserBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>("V1/Users", body, config);
  return res.data;
};

const editUser = async (
  body: IEditUserBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Users/${body.id}`,
    body,
    config,
  );
  return res.data;
};

const deleteUser = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.delete<IResBase<null>>(`V1/Users/${id}`, config);
  return res.data;
};

const getPremissions = async () => {
  const res = await http.get<IResBase<null>>(`V1/Users/UserPermission`);
  return res.data;
};

export { getUsers, getUser, createUser, editUser, deleteUser, getPremissions };
