import { Dispatch, SetStateAction } from "react";
import { IGetCustomersResponse } from "../../../services/models/getCustomers";


export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customersList: IGetCustomersResponse | null;
  selectedCustomer: IGetCustomersResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
}
interface IActions {
  setSelectedCustomer: Dispatch<
    SetStateAction<IGetCustomersResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getCustomersList: (values: { reset?: boolean }) => void;
}
