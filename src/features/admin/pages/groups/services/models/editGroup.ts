import { ICreateGroupBody } from "./createGroup";

export interface IEditGroupBody extends ICreateGroupBody {
  id: number;
}
