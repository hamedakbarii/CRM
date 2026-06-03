import { IPagination } from "@/shared/constants/types";

interface IGetCustomerSystemAccessParams {
  CustomerId?: number;
}

interface IGetCustomerSystemAccessResponse {
  id: number | undefined;
  customerId: number;
  username: string;
  password: string;
  type: number;
  createdAt: string;
  priority: number;
  list: ICustomerSystemAccess[];
  pagination: IPagination;
  extraData: any;
}

export interface ICustomerSystemAccess {
  id: number | undefined;
  customerId: number;
  username: string;
  password: string;
  priority: number;
  type: number;
  createdAt: string;
  ipAddress: string;
}

interface IEditCustomerSystemAccessParams {
  id: number;
  customerId: number;
  username: string;
  password: string;
  priority: number;
  type: number;
  createdAt: string;
  ipAddress: string;
}

export {
  IGetCustomerSystemAccessParams,
  IGetCustomerSystemAccessResponse,
  IEditCustomerSystemAccessParams,
};
