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

export interface ICreateEmployeeReportBackupItem {
  productId: number | string;
  backupType: BackupEnumValue;
  backupLocationType: BackupEnumValue;
  backupStatusType: BackupEnumValue;
  description?: string | null;
}

export interface ICreateEmployeeReportBody {
  backupReports: ICreateEmployeeReportBackupItem[];
}

export interface IBackupTypeOption {
  key: number | string;
  label: string;
}

export type IBackupReportRecord = Record<string, any>;

type RequestConfig = AxiosRequestConfig<any> & { silent?: boolean };

export interface IEmployeeReportParams {
  EmployeeId?: number | string;
  FromDate?: string;
  ToDate?: string;
  PageSize?: number;
  PageNumber?: number;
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

const getEmployeeReports = async (
  params: IEmployeeReportParams,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.get<IResBase<any>>("V1/employee_report", {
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

const createEmployeeReport = async (
  body: ICreateEmployeeReportBody,
  config?: AxiosRequestConfig<any>,
) => {
  const res = await http.post<IResBase<any>>("V1/employee_report", body, config);

  return res.data;
};

export {
  getBackupReports,
  getBackupReportById,
  getBackupTypeOptions,
  getBackupLocationTypeOptions,
  getBackupStatusTypeOptions,
  createEmployeeReport,
  getEmployeeReports,
};
