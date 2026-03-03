import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetTaskBoardContributersParams,
  IGetTaskBoardContributersResponse,
} from "./models/getTaskBoardContributers";
import { ICreateTaskBoardContributerBody } from "./models/createTaskBoardContributer";
import { IGetTaskBoardContributerResponse } from "./models/getTaskBoardContributer";
import { IDeleteTaskBoardContributerPathParams } from "./models/deleteTaskBoardContributer";

const getTaskBoardContributers = async (
  params: IGetTaskBoardContributersParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetTaskBoardContributersResponse>>(
    "V1/TaskBoardContribute",
    {
      ...config,
      params,
    }
  );

  return res.data;
};

const getTaskBoardContributer = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetTaskBoardContributerResponse>>(
    `V1/TaskBoardContribute/${id}`,
    config
  );

  return res.data;
};

const createTaskBoardContributer = async (
  body: ICreateTaskBoardContributerBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>(
    "V1/TaskBoardContribute",
    body,
    config
  );
  return res.data;
};

const deleteTaskBoardContributer = async (
  pathParams: IDeleteTaskBoardContributerPathParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/TaskBoardContribute/${pathParams.employeeId}/${pathParams.taskBoardId}`,
    config
  );
  return res.data;
};

export {
  getTaskBoardContributers,
  getTaskBoardContributer,
  createTaskBoardContributer,
  deleteTaskBoardContributer,
};
