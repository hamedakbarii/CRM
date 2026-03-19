import { Dispatch, SetStateAction } from "react";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { IGetCustomerActivitiesResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivity";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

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
  employee?: {
    id: number;
    name: string;
  };
  customerId?: number;
  type?: ActivityType;
  status?: ActivityStatus;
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
