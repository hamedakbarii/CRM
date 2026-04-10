export interface ITicketMessage {
  senderPicture: string;
  id: number;
  ticketId: number;
  message: string;
  createdAt: string;
  isFromSupport: boolean;
  sentAt: string;
}

export interface ITicketMessageResponse {
  list: ITicketMessage[];
}