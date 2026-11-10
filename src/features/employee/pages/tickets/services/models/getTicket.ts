export interface IGetTicketResponse {
  customerPicture: any;
  id: number;
  title: string;
  description: string;
  file: string | null;
  ticketStatus: number;
  createdAt: string;
  lastResponseDate: string;
  customerName: string;
  isConvertedToTask: boolean;
}
