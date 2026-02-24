import { ICreateCustomerBody } from "./createCustomer";

export interface IEditCustomerBody extends ICreateCustomerBody {
  userId: number;
}
