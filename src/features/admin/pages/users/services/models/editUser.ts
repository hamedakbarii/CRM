import { ICreateUserBody } from "./createUser";

export interface IEditUserBody extends Omit<
  ICreateUserBody,
  "password" | "email"
> {
  id: number;
  email: string;
  password?: string;
  roles: number[] | null | undefined;
  permissions: any;
}
