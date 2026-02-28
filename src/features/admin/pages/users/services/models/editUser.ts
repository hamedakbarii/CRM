import { ICreateUserBody } from "./createUser";

export interface IEditUserBody extends Omit<ICreateUserBody, "password"> {
  id: number;
}
