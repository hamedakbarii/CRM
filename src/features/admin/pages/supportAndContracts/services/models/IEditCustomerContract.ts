import { ICreateCustomerContactBody } from "./ICreateCustomerContract";

export interface IEditCustomerContactBody extends ICreateCustomerContactBody {
  id: number;
}
