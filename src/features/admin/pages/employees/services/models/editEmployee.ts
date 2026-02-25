import { ICreateEmployeeBody } from "./createEmployee";

export interface IEditEmployeeBody extends ICreateEmployeeBody {
  id: number;
  phoneNumber: string;
  email: string;
}
