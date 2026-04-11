export interface ITicketMessage {
  id: number;
  ticketId: number;
  message: string;
  createdAt: string;
  isFromSupport: boolean;
  sentAt: string;
  senderPicture: string
}

export interface ITicketMessageResponse {
  list: ITicketMessage[];
}