import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetTaskLabelsParams,
  IGetTaskLabelsResponse,
} from "./models/getTaskLabels";
import { IGetTaskLabelResponse } from "./models/getTaskLabel";
import { ICreateTaskLabelBody } from "./models/createTaskLabel";
import { IEditTaskLabelBody } from "./models/editTaskLabel";

const getTaskLabels = async (
  params: IGetTaskLabelsParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetTaskLabelsResponse>>("V1/TaskLabel", {
    ...config,
    params,
  });

  return res.data;
};

const getTaskLabel = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetTaskLabelResponse>>(
    `V1/TaskLabel/${id}`,
    config
  );
  return res.data;
};

const createTaskLabel = async (
  body: ICreateTaskLabelBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>("V1/TaskLabel", body, config);
  return res.data;
};

const editTaskLabel = async (
  body: IEditTaskLabelBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/TaskLabel/${body.id}`,
    body,
    config
  );
  return res.data;
};

const deleteTaskLabel = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.delete<IResBase<null>>(`V1/TaskLabel/${id}`, config);
  return res.data;
};

export {
  getTaskLabels,
  getTaskLabel,
  createTaskLabel,
  editTaskLabel,
  deleteTaskLabel,
};
