import { ICreateCustomerActivityBody } from "./createCustomerActivity";

export interface IEditCustomerActivityBody extends ICreateCustomerActivityBody {
  id: number;
}
