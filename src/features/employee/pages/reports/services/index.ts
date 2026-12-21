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
  description: string;
  employeeId: number | string;
  productId: number | string;
}

export type IBackupReportRecord = Record<string, any>;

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

export { getBackupReports, getBackupReportById, createBackupReport };
