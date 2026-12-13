import http from "@/app/config/intereptor";
import { IResBase } from "@/app/config/intereptor/base";

export type TenantEmployee = {
  id: number;
  employeeId: number;
  name: string;
  extensionNumber: number;
};

export type VoipTenant = {
  id: number;
  name: string;
  tenantSecretKey: string;
  host?: string | null;
  port?: number | null;
  username?: string | null;
};

export type CallType = "IncomingCall" | "OutgoingCall";

export type VoipCallLog = {
  id: number;
  tenantName?: string | null;
  originCaller?: string | null;
  destinationCaller?: string | null;
  callerIdName?: string | null;
  cause?: string | null;
  startAt?: string | null;
  endAt?: string | null;
  callType?: CallType | string | null;
};

export type PagedList<T> = {
  list: T[] | null;
  pagination: {
    totalCount: number;
    totalPages: number;
    pageNumber: number | null;
    pageSize: number | null;
  };
  extraData?: unknown;
};

export type AddTenantEmployeeParams = {
  employeeId: number;
  extensionNumber: number;
};

export type SetTenantSettingParams = {
  tenantId?: number;
  host: string;
  port: number;
  username: string;
  password: string;
};

const getAllTenant = async (options?: { silent?: boolean }) => {
  const res = await http.get<IResBase<PagedList<VoipTenant>>>(
    "V1/voip-gateway/get-all-tenant",
    { silent: options?.silent } as any,
  );
  return res.data;
};

const getTenant = async (tenantId: number, options?: { silent?: boolean }) => {
  const res = await http.get<IResBase<VoipTenant>>(
    "V1/voip-gateway/get-tenant",
    {
      params: { tenantId },
      silent: options?.silent,
    } as any,
  );
  return res.data;
};

const addTenant = async (params: { tenantId: number }) => {
  const res = await http.post<IResBase<null>>(
    "V1/voip-gateway/add-tenant",
    null,
    { params },
  );
  return res.data;
};

const updateTenant = async (params: any) => {
  const res = await http.put<IResBase<null>>(
    "V1/voip-gateway/update-tenant",
    params,
  );
  return res.data;
};

const setTenantSetting = async (params: SetTenantSettingParams) => {
  const res = await http.post<IResBase<null>>(
    "V1/voip-gateway/set-tenant-setting",
    params,
  );
  return res.data;
};

const addTenantEmployee = async (params: AddTenantEmployeeParams) => {
  const res = await http.post<IResBase<null>>(
    "V1/voip-gateway/add-tenant-employee",
    params,
  );
  return res.data;
};

const getTenantEmployee = async (params: { employeeId: number }) => {
  const res = await http.post<IResBase<TenantEmployee>>(
    "V1/voip-gateway/get-tenant-employee",
    params,
  );
  return res.data;
};

const getAllTenantEmployee = async () => {
  const res = await http.get<IResBase<TenantEmployee[]>>(
    "V1/voip-gateway/get-all-tenant-employee",
  );
  return res.data;
};

const updateTenantEmployee = async (params: {
  employeeId: number;
  employeeName: string;
  extensionNumber: number;
}) => {
  const res = await http.put<IResBase<null>>(
    "V1/voip-gateway/update-tenant-employee",
    params,
  );
  return res.data;
};

const deleteTenantEmployee = async (id: string | number) => {
  const res = await http.delete<IResBase<null>>(
    `V1/voip-gateway/delete-tenant-employee/${id}`,
  );
  return res.data;
};

const getCallLogs = async (params?: {
  OriginCaller?: string;
  DestinationCaller?: string;
  CallerIdName?: string;
  FromDate?: string;
  ToDate?: string;
  PageNumber?: number;
  PageSize?: number;
}) => {
  const res = await http.get<IResBase<PagedList<VoipCallLog>>>(
    "V1/voip-gateway/call-logs",
    { params },
  );
  return res.data;
};

export {
  addTenant,
  getTenant,
  getAllTenant,
  updateTenant,
  setTenantSetting,
  addTenantEmployee,
  getTenantEmployee,
  getAllTenantEmployee,
  updateTenantEmployee,
  deleteTenantEmployee,
  getCallLogs,
};
