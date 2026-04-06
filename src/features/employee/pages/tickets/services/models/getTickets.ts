import { IPagination } from "@/shared/constants/types";

interface IGetTicketsParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
  TicketStatus?: number;
  CustomerName?: string;
  FromCreateDate?: string;
  UpToCreateDate?: string;
  CustomerId: number | undefined;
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
