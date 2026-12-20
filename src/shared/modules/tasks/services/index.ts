import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";
import { AxiosRequestConfig } from "axios";
import { IGetTasksParams, IGetTasksResponse } from "./models/getTasks";
import { ICreateTaskBody } from "./models/createTask";
import { IGetTaskResponse } from "./models/getTask";
import { IEditTaskBody } from "./models/editTask";
import { IAttachFileBody } from "./models/attachFile";
import { IDeleteAttachedFileBody } from "./models/deleteAttachedFile";
import { ICreateTaskCommentBody } from "./models/createTaskComment";
import { IEditTaskCommentBody } from "./models/editTaskComment";
import {
  IGetTaskCommentsParams,
  IGetTaskCommentsResponse,
} from "./models/getTaskComments";
import { IGetChecklistResponse } from "./models/checkList";
import { ITaskPrioritizationOption } from "./models/getTaskPrioritization";

const getTasks = async (
  params: IGetTasksParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetTasksResponse>>("V1/Task", {
    ...config,
    params,
    paramsSerializer: {
      indexes: null,
    },
  });

  return res.data;
};

const getTask = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<IGetTaskResponse>>(
    `V1/Task/${id}`,
    config,
  );

  return res.data;
};

const createTask = async (
  body: ICreateTaskBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>("V1/Task", body, config);
  return res.data;
};

const editTask = async (
  body: IEditTaskBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Task/${body.id}`,
    body,
    config,
  );
  return res.data;
};

const deleteTask = async (id: number, config?: AxiosRequestConfig<any>) => {
  const res = await http.delete<IResBase<null>>(`V1/Task/${id}`, config);
  return res.data;
};

const attachFile = async (
  body: IAttachFileBody,
  config?: AxiosRequestConfig<any>,
) => {
  const { taskId, file, fileName, fileExtension } = body;

  const res = await http.post<IResBase<null>>(
    `V1/Task/${taskId}/File`,
    {
      id: taskId,
      file,
      fileName,
      fileExtension,
    },
    config,
  );

  return res.data;
};

const deleteAttachedFile = async (
  body: IDeleteAttachedFileBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.delete<IResBase<null>>(
    `V1/Task/${body.taskId}/${body.fileId}`,
    config,
  );

  return res.data;
};

const getTaskComments = async (
  params: IGetTaskCommentsParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IGetTaskCommentsResponse>>(
    "V1/TaskComment",
    {
      ...config,
      params,
      paramsSerializer: {
        indexes: null,
      },
    },
  );

  return res.data;
};

const createTaskComment = async (
  body: ICreateTaskCommentBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>("V1/TaskComment", body, config);
  return res.data;
};

const editTaskComment = async (
  body: IEditTaskCommentBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/TaskComment/${body.id}`,
    body,
    config,
  );
  return res.data;
};

const deleteTaskComment = async (
  id: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.delete<IResBase<null>>(`V1/TaskComment/${id}`, config);
  return res.data;
};

const getCheckListItem = async () => {
  try {
    const res = await http.get<IResBase<IGetChecklistResponse>>(
      "V1/Task/get-check-list-item",
    );
    return res.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

const getEmployeeInfo = async () => {
  const res = await http.get(`V1/Task/GetEmployeeInfo`);
  return res?.data;
};

const getTaskPrioritization = async (config?: AxiosRequestConfig<any>) => {
  const res = await http.get<IResBase<ITaskPrioritizationOption[]>>(
    "V1/Task/get-task-prioritization",
    config,
  );
  return res.data;
};

const updateTaskPriorization = async (
  id: number,
  taskPrioritization: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<null>>(
    `V1/Task/update-task-priorization/${id}`,
    null,
    {
      ...config,
      params: {
        ...(config?.params ?? {}),
        taskPrioritization,
      },
    },
  );
  return res.data;
};

const sendForCompletedTask = async (
  taskCode: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<null>>(
    "V1/messages/send-for-completed-task",
    null,
    {
      ...config,
      params: {
        ...(config?.params ?? {}),
        taskCode,
      },
    },
  );
  return res.data;
};

export {
  getTasks,
  getTask,
  createTask,
  editTask,
  deleteTask,
  attachFile,
  deleteAttachedFile,
  getTaskComments,
  createTaskComment,
  editTaskComment,
  deleteTaskComment,
  getCheckListItem,
  getEmployeeInfo,
  getTaskPrioritization,
  updateTaskPriorization,
  sendForCompletedTask,
};
