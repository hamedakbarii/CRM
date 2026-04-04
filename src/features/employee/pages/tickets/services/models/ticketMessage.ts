export interface ITicketMessage {
  id: number;
  ticketId: number;
  senderId: number;
  message: string;
  sentAt: string;
  isFromSupport: boolean;
}
