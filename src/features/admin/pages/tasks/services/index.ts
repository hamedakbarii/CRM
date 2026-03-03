import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetTasksParams, IGetTasksResponse } from "./models/getTasks";
import { ICreateTaskBody } from "./models/createTask";
import { IGetTaskResponse } from "./models/getTask";
import { IEditTaskBody } from "./models/editTask";

const getTasks = async (
  params: IGetTasksParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetTasksResponse>>("V1/Task", {
    ...config,
    params,
  });

  return res.data;
};

const getTask = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetTaskResponse>>(
    `V1/Task/${id}`,
    config
  );

  return res.data;
};

const createTask = async (
  body: ICreateTaskBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>("V1/Task", body, config);
  return res.data;
};

const editTask = async (
  body: IEditTaskBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Task/${body.id}`,
    body,
    config
  );
  return res.data;
};

const deleteTask = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.delete<IResBase<null>>(`V1/Task/${id}`, config);
  return res.data;
};

export { getTasks, getTask, createTask, editTask, deleteTask };
