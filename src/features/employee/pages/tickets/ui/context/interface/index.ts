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
  ticketStatus: number;
  customer: any;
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
  setTicketStatus: Dispatch<SetStateAction<number | null>>;
  setCreateDateRange: Dispatch<SetStateAction<any>>;
  setCustomer: Dispatch<SetStateAction<any>>;
}
interface IHandlers {
  getTicketsList: (values: { reset?: boolean }) => void;
  getTicketById: (id: number) => void;
  handlePersistParams: any
}
