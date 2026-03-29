import { ICreateTicketBody } from "./createTicket";

export interface IEditTicketBody extends ICreateTicketBody {
  id: number;
}
