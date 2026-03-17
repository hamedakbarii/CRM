import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetGroupsParams, IGetGroupsResponse } from "./models/getGroups";
import { ICreateGroupBody } from "./models/createGroup";
import { IEditGroupBody } from "./models/editGroup";
import { IGetGroupResponse } from "./models/getGroup";

const getGroups = async (
  params: IGetGroupsParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetGroupsResponse>>("V1/Group", {
    ...config,
    params,
  });

  return res.data;
};

const getGroup = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetGroupResponse>>(
    `V1/Group/${id}`,
    config
  );

  return res.data;
};

const createGroup = async (
  body: ICreateGroupBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>("V1/Group", body, config);
  return res.data;
};

const editGroup = async (
  body: IEditGroupBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Group/${body.id}`,
    body,
    config
  );
  return res.data;
};

const deleteGroup = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.delete<IResBase<null>>(`V1/Group/${id}`, config);
  return res.data;
};

const toggleGroup = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.put(`V1/Group/${id}/Toggle`, config);
  return res.data;
};

export {
  getGroups,
  getGroup,
  createGroup,
  editGroup,
  deleteGroup,
  toggleGroup,
};
