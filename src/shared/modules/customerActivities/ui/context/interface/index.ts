import { Dispatch, SetStateAction } from "react";
import { IGetCustomerActivitiesResponse } from "../../../services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "../../../services/models/getCustomerActivity";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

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
  customer: IAutoCompleteUIOptions<string, number, never, string | null> | null;
  actions: {
    add: boolean;
    edit: boolean;
  };
}
interface IActions {
  setSelectedCustomerActivity: Dispatch<
    SetStateAction<IGetCustomerActivitiesResponse["list"][number] | null>
  >;
  setActions: Dispatch<
    SetStateAction<{
      add: boolean;
      edit: boolean;
    }>
  >;
  setCustomerActivity: Dispatch<
    SetStateAction<IGetCustomerActivityResponse | null>
  >;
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
}
interface IHandlers {
  getCustomerActivitiesList: (values: { reset?: boolean }) => void;
  getCustomerActivityById: (id: number) => void;
}
