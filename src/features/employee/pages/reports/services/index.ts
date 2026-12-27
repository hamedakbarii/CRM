import type { AxiosRequestConfig } from "axios";

import http from "@/app/config/intereptor";
import type { IResBase } from "@/app/config/intereptor/base";

export type BackupEnumValue = number | string;

type RequestConfig = AxiosRequestConfig<any> & { silent?: boolean };

export interface IEnumOptionResponse {
  key: number | string;
  label: string;
}

export interface IDailyReportParams {
  ReportStatus?: number;
  EmployeeId?: number | string;
  FromDate?: string;
  ToDate?: string;
  PageNumber?: number;
  PageSize?: number;
}

export interface ICreateDailyReportBackupItem {
  productId: number | string;
  backupType: BackupEnumValue;
  backupLocationType: BackupEnumValue;
  backupStatusType: BackupEnumValue;
  description: string | null;
}

export interface ICreateDailyReportTaskItem {
  taskSprintId: number | string;
  actualTime: number | null;
  description: string | null;
}

export interface ICreateDailyReportBody {
  backupReports: ICreateDailyReportBackupItem[];
  taskReports: ICreateDailyReportTaskItem[];
}

export interface ITaskSprintListParams {
  TaskCode?: number | string;
  SprintStatus?: number;
  SprintActionStatus?: number;
  EmployeeId?: number | string;
  StartAt?: string;
  EndAt?: string;
  pageNumber?: number;
  pageSize?: number;
}

const getDailyReports = async (
  params: IDailyReportParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/daily_report", {
    ...config,
    params,
    paramsSerializer: {
      indexes: null,
    },
  });

  return res.data;
};

const getAdminDailyReports = async (
  params: IDailyReportParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/daily_report/admin", {
    ...config,
    params,
    paramsSerializer: {
      indexes: null,
    },
  });

  return res.data;
};

const getDailyReportDetails = async (
  reportId: number | string,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>(
    `V1/daily_report/${reportId}`,
    config,
  );

  return res.data;
};

const createDailyReport = async (
  body: ICreateDailyReportBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<any>>("V1/daily_report", body, config);

  return res.data;
};

const createDailyReportAndTransferToManager = async (
  body: ICreateDailyReportBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<any>>(
    "V1/daily_report/add_and_transfer_to_manager",
    body,
    config,
  );

  return res.data;
};

const updateDailyReportStatus = async (
  reportId: number | string,
  reportStatus: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<any>>(
    `V1/daily_report/status/${reportId}`,
    { reportStatus },
    config,
  );

  return res.data;
};

const updateAdminDailyReportStatus = async (
  reportId: number | string,
  reportStatus: number,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.put<IResBase<any>>(
    `V1/daily_report/admin/status/${reportId}`,
    undefined,
    {
      ...config,
      params: {
        ...config?.params,
        status: reportStatus,
      },
    },
  );

  return res.data;
};

const getBackupTypeOptions = async (config?: RequestConfig) => {
  const res = await http.get<IResBase<IEnumOptionResponse[]>>(
    "V1/daily_report/backup_type",
    config,
  );

  return res.data;
};

const getBackupLocationTypeOptions = async (config?: RequestConfig) => {
  const res = await http.get<IResBase<IEnumOptionResponse[]>>(
    "V1/daily_report/backup_location",
    config,
  );

  return res.data;
};

const getBackupStatusTypeOptions = async (config?: RequestConfig) => {
  const res = await http.get<IResBase<IEnumOptionResponse[]>>(
    "V1/daily_report/backup_status",
    config,
  );

  return res.data;
};

const getDailyReportStatusOptions = async (config?: RequestConfig) => {
  const res = await http.get<IResBase<IEnumOptionResponse[]>>(
    "V1/daily_report/dail_report_status",
    config,
  );

  return res.data;
};

const getTaskSprintList = async (
  params: ITaskSprintListParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/Task/Spritnt", {
    ...config,
    params: {
      pageNumber: params.pageNumber ?? 1,
      pageSize: params.pageSize ?? 10,
      EmployeeId: params.EmployeeId,
      TaskCode: params.TaskCode,
      SprintStatus: params.SprintStatus,
      SprintActionStatus: params.SprintActionStatus,
      StartAt: params.StartAt,
      EndAt: params.EndAt,
    },
    paramsSerializer: {
      indexes: null,
    },
  });

  return res.data;
};

export {
  getDailyReports,
  getAdminDailyReports,
  getDailyReportDetails,
  createDailyReport,
  createDailyReportAndTransferToManager,
  updateDailyReportStatus,
  updateAdminDailyReportStatus,
  getBackupTypeOptions,
  getBackupLocationTypeOptions,
  getBackupStatusTypeOptions,
  getDailyReportStatusOptions,
  getTaskSprintList,
};
