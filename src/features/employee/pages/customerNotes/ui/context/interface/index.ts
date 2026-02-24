import { Dispatch, SetStateAction } from "react";
import { IGetCustomerNotesResponse } from "../../../services/models/getCustomerNotes";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customerNotesList: IGetCustomerNotesResponse | null;
  selectedCustomerNote: IGetCustomerNotesResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  customer: ICustomAutoCompleteOptions<
    string,
    number,
    never,
    string | null
  > | null;
}
interface IActions {
  setSelectedCustomerNote: Dispatch<
    SetStateAction<IGetCustomerNotesResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setCustomer: Dispatch<
    SetStateAction<ICustomAutoCompleteOptions<
      string,
      number,
      never,
      string | null
    > | null>
  >;
}
interface IHandlers {
  getCustomerNotesList: (values: { reset?: boolean }) => void;
}
