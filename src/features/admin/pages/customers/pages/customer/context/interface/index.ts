import { IGetCustomerResponse } from "../../../../services/models/getCustomer";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customer: IGetCustomerResponse | null;
}
interface IActions {}
interface IHandlers {
  getCustomerById: (id: number) => void;
}
