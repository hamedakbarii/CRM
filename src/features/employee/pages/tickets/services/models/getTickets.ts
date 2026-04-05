import { IPagination } from "@/shared/constants/types";

interface IGetTicketsParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
  status?: string;
  customerName?: string;
  FromCreateDate?: string;
  UpToCreateDate?: string;
}

interface IGetTicketsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  contractName: string;
  contractSupportId: number;
  createdAt: string;
  customerName: string;
  description: string;
  id: number;
  lastResponseDate: string;
  ticketStatus: number;
  title: string;
}

export { IGetTicketsParams, IGetTicketsResponse };
