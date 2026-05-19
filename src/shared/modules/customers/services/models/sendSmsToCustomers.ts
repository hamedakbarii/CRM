export interface ISendSmsToCustomersBody {
  customerIds?: number[];
  sendAll?: boolean;
  message: string;
  sendContact: boolean;
}
