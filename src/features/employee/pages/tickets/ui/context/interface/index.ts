import { Dispatch, SetStateAction } from "react";
import { IGetTicketsResponse } from "../../../services/models/getTickets";
import { IGetTicketResponse } from "../../../services/models/getTicket";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  ticketsList: IGetTicketsResponse | null;
  ticket: IGetTicketResponse | null;
  selectedTicket: IGetTicketsResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
  status: string
  customerName: string;
  createDateRange: any;
}
interface IActions {
  setTicket: Dispatch<SetStateAction<IGetTicketResponse | null>>;
  setSelectedTicket: Dispatch<
    SetStateAction<IGetTicketsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
  setStatus: Dispatch<SetStateAction<string>>;
  setCustomerName: Dispatch<SetStateAction<string>>;
  setCreateDateRange: Dispatch<SetStateAction<any>>;
}
interface IHandlers {
  getTicketsList: (values: { reset?: boolean }) => void;
  getTicketById: (id: number) => void;
  handlePersistParams: any
}
