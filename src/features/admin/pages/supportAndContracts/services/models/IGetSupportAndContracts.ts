// shared/constants/types/supportContracts.ts
import { IPagination } from "@/shared/constants/types";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

export interface IGetSupportAndContractsParams {
  Q?: string;
  CustomerId?: number;
  ProductId?: number;
  ContractName?: string;
  StartDateFrom?: string;
  EndDateTo?: string;
  IsActive?: boolean;
  Status?: boolean;
  PageNumber?: number;
  PageSize?: number;
  OrderBy?: string;
  OrderType?: 'asc' | 'desc' | "1" | "2";
}

export interface IGetCustomerContactsResponse {
  list: IList[];
  pagination: IPagination;
}

export interface IList {
  contractId: number;
  id: number;
  description: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  customerId: number;
  productId: number;
  productName: string;
  contractName: string;
  status: boolean;
}

// اضافه کردن تایپ برای مقادیر تاریخ
export type DateRangeValue = {
  from: DayValue;
  to: DayValue;
} | null;