import { ICreateCustomerNoteBody } from "./createCustomerNote";

export interface IEditCustomerNoteBody extends ICreateCustomerNoteBody {
  id: number;
  customerId: number;
}
