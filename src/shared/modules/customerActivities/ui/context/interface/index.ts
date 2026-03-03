import { Dispatch, SetStateAction } from "react";
import { IGetCustomerActivitiesResponse } from "../../../services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "../../../services/models/getCustomerActivity";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customerActivitiesList: IGetCustomerActivitiesResponse | null;
  customerActivity: IGetCustomerActivityResponse | null;
  selectedCustomerActivity:
    | IGetCustomerActivitiesResponse["list"][number]
    | null;
  employeeId?: number;
  customerId?: number;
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
  setSelectedCustomerActivity: Dispatch<
    SetStateAction<IGetCustomerActivitiesResponse["list"][number] | null>
  >;
  setCustomerActivity: Dispatch<
    SetStateAction<IGetCustomerActivityResponse | null>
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
  getCustomerActivitiesList: (values: { reset?: boolean }) => void;
  getCustomerActivityById: (id: number) => void;
}
