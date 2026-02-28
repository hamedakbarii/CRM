import { Dispatch, SetStateAction } from "react";
import { IGetTicketsResponse } from "../../../services/models/getTickets";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  ticketsList: IGetTicketsResponse | null;
  selectedTicket: IGetTicketsResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
}
interface IActions {
  setSelectedTicket: Dispatch<
    SetStateAction<IGetTicketsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getTicketsList: (values: { reset?: boolean }) => void;
}
