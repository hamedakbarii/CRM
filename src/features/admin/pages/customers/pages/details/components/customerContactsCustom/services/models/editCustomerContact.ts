import { ICreateCustomerContactBody } from "./createCustomerContact";

export interface IEditCustomerContactBody extends ICreateCustomerContactBody {
  id: number;
}
