import type { AxiosRequestConfig } from "axios";

import http from "@/app/config/intereptor";
import type { IResBase } from "@/app/config/intereptor/base";

export type BackupEnumValue = number | string;

export interface IBackupReportParams {
  CreatorId?: number | string;
  EmployeeId?: number | string;
  ProductId?: number | string;
  BackupType?: BackupEnumValue;
  BackupLocationType?: BackupEnumValue;
  BackupStatusType?: BackupEnumValue;
  FromDate?: string;
  ToDate?: string;
  PageSize?: number;
  PageNumber?: number;
}

export interface ICreateBackupReportBody {
  backupLocationType: BackupEnumValue;
  backupStatusType: BackupEnumValue;
  backupType: BackupEnumValue;
  employeeId: number | string;
  productId: number | string;
}

export interface IBackupTypeOption {
  key: number | string;
  label: string;
}

export type IBackupReportRecord = Record<string, any>;

type RequestConfig = AxiosRequestConfig<any> & { silent?: boolean };

export interface ITaskReportParams {
  TaskCode?: number | string;
  StartTaskStatus?: number;
  EndTaskStatus?: number;
  EmployeeId?: number | string;
  StartAt?: string;
  EndAt?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface ITaskReportRecord {
  id?: number | string;
  taskCode?: number | string;
  taskTitle?: string;
  employeeId?: number | string;
  employeeName?: string;
  startDate?: string | null;
  startTaskStatus?: number | string | null;
  endDate?: string | null;
  endTaskStatus?: number | string | null;
  time?: number | string | null;
  actualTime?: number | string | null;
  description?: string | null;
  [key: string]: any;
}

const getBackupReports = async (
  params: IBackupReportParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/backup_report", {
    ...config,
    params,
    paramsSerializer: {
      indexes: null,
    },
  });

  return res.data;
};

const getBackupTypeOptions = async (config?: RequestConfig) => {
  const res = await http.get<IResBase<IBackupTypeOption[]>>(
    "V1/backup_report/backup-type",
    config,
  );

  return res.data;
};

const getBackupLocationTypeOptions = async (config?: RequestConfig) => {
  const res = await http.get<IResBase<IBackupTypeOption[]>>(
    "V1/backup_report/backup-location_type",
    config,
  );

  return res.data;
};

const getBackupStatusTypeOptions = async (config?: RequestConfig) => {
  const res = await http.get<IResBase<IBackupTypeOption[]>>(
    "V1/backup_report/backup-status_type",
    config,
  );

  return res.data;
};

const getTaskReports = async (
  params: ITaskReportParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/Task/Spritnt", {
    ...config,
    params,
    paramsSerializer: {
      indexes: null,
    },
  });

  return res.data;
};

const getBackupReportById = async (
  id: number | string,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<IBackupReportRecord>>(
    `V1/backup_report/${id}`,
    config,
  );

  return res.data;
};

const createBackupReport = async (
  body: ICreateBackupReportBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<any>>("V1/backup_report", body, config);

  return res.data;
};

export {
  getBackupReports,
  getBackupReportById,
  getBackupTypeOptions,
  getBackupLocationTypeOptions,
  getBackupStatusTypeOptions,
  createBackupReport,
  getTaskReports,
};
