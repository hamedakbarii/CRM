interface IGetTicketResponse {
  id: number;
  title: string;
  description: string;
  file: string | null;
  customerName: string;
  createdAt: Date;
  lastResponseDate: Date;
}

export { IGetTicketResponse };
