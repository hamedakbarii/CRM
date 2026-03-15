import { Dispatch, SetStateAction } from "react";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { IGetCustomerNotesResponse } from "@/shared/modules/customerNotes/services/models/getCustomerNotes";
import { IGetCustomerNoteResponse } from "@/shared/modules/customerNotes/services/models/getCustomerNote";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customerNotesList: IGetCustomerNotesResponse | null;
  customerNote: IGetCustomerNoteResponse | null;
  selectedCustomerNote: IGetCustomerNotesResponse["list"][number] | null;
  customerInfo?: {
    id: number;
    name: string;
    picture: string | null;
  };
  employeeId?: number;
  pageNumber: number;
  pageSize: number;
  customer: IAutoCompleteUIOptions<string, number, never, string | null> | null;
  actions: {
    add: boolean;
    edit: boolean;
  };
}
interface IActions {
  setSelectedCustomerNote: Dispatch<
    SetStateAction<IGetCustomerNotesResponse["list"][number] | null>
  >;
  setCustomerNote: Dispatch<SetStateAction<IGetCustomerNoteResponse | null>>;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setCustomer: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<
      string,
      number,
      never,
      string | null
    > | null>
  >;
  setActions: Dispatch<
    SetStateAction<{
      add: boolean;
      edit: boolean;
    }>
  >;
}
interface IHandlers {
  getCustomerNotesList: (values: { reset?: boolean }) => void;
  getCustomerNoteById: (id: number) => void;
}
