import { Dispatch, SetStateAction } from "react";
import { IGetCustomerContactsResponse } from "@/shared/modules/customerContacts/services/models/getCustomerContacts";
import { IGetCustomerContactResponse } from "@/shared/modules/customerContacts/services/models/getCustomerContact";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customerContactsList: IGetCustomerContactsResponse | null;
  customerContact: IGetCustomerContactResponse | null;
  selectedCustomerContact: IGetCustomerContactsResponse["list"][number] | null;
  customerId: number;
  pageNumber: number;
  pageSize: number;
  name: string;
  actions: {
    add: boolean;
    edit: boolean;
  };
}
interface IActions {
  setSelectedCustomerContact: Dispatch<
    SetStateAction<IGetCustomerContactsResponse["list"][number] | null>
  >;
  setCustomerContact: Dispatch<
    SetStateAction<IGetCustomerContactResponse | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
  setActions: Dispatch<
    SetStateAction<{
      add: boolean;
      edit: boolean;
    }>
  >;
}
interface IHandlers {
  getCustomerContactsList: (values: { reset?: boolean }) => void;
  getCustomerContactById: (id: number) => void;
}
