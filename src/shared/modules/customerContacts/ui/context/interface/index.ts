import { Dispatch, SetStateAction } from "react";
import { IGetCustomerContactsResponse } from "../../../services/models/getCustomerContacts";
import { IGetCustomerContactResponse } from "../../../services/models/getCustomerContact";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customerContactsList: IGetCustomerContactsResponse | null;
  customerContact: IGetCustomerContactResponse | null;
  selectedCustomerContact: IGetCustomerContactsResponse | null;
  customerId: number;
  pageNumber: number;
  pageSize: number;
  name: string;
}
interface IActions {
  setSelectedCustomerContact: Dispatch<
    SetStateAction<IGetCustomerContactsResponse | null>
  >;
  setCustomerContact: Dispatch<
    SetStateAction<IGetCustomerContactResponse | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getCustomerContactsList: (values: { reset?: boolean }) => void;
  getCustomerContactById: (id: number) => void;
}
