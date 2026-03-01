import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import {
  IGetTaskBoardsParams,
  IGetTaskBoardsResponse,
} from "./models/getTaskBoards";
import { IGetTaskBoardResponse } from "./models/getTaskBoard";
import { ICreateTaskBoardBody } from "./models/createTaskBoard";
import { IEditTaskBoardBody } from "./models/editTaskBoard";

const getTaskBoards = async (
  params: IGetTaskBoardsParams,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.get<IResBase<IGetTaskBoardsResponse>>("V1/TaskBoard", {
    ...config,
    params,
  });

  return res.data;
};

const getTaskBoard = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetTaskBoardResponse>>(
    `V1/TaskBoard/${id}`,
    config
  );
  return res.data;
};

const createTaskBoard = async (
  body: ICreateTaskBoardBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.post<IResBase<null>>("V1/TaskBoard", body, config);
  return res.data;
};

const editTaskBoard = async (
  body: IEditTaskBoardBody,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.put<IResBase<null>>(
    `V1/TaskBoard/${body.id}`,
    body,
    config
  );
  return res.data;
};

const deleteTaskBoard = async (
  id: number,
  config?: AxiosRequestConfig<any>
) => {
  const res = await http.delete<IResBase<null>>(`V1/TaskBoard/${id}`, config);
  return res.data;
};

export {
  getTaskBoards,
  getTaskBoard,
  createTaskBoard,
  editTaskBoard,
  deleteTaskBoard,
};
