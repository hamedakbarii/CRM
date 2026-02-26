import { ICreateContractBody } from "./createContract";

export interface IEditContractBody extends ICreateContractBody {
  id: number;
}
