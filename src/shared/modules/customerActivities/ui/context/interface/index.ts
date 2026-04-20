import { Dispatch, SetStateAction } from "react";
import { IGetCustomerActivitiesResponse } from "../../../services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "../../../services/models/getCustomerActivity";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
  onActivityChange?: () => void;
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
  pageNumber: number;
  pageSize: number;
  customer: IAutoCompleteUIOptions<string, number, never, string | null> | null;
  actions: {
    add: boolean;
    edit: boolean;
  };
  activityType: ActivityType | null;
  activityStatus: ActivityStatus | null;
  activityCompletionTime: DayValue;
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
  setActivityType: Dispatch<SetStateAction<ActivityType | null>>;
  setActivityStatus: Dispatch<SetStateAction<ActivityStatus | null>>;
  setActivityCompletionTime: Dispatch<SetStateAction<DayValue>>;
}
interface IHandlers {
  getCustomerActivitiesList: (values: { reset?: boolean }) => void;
  getCustomerActivityById: (id: number) => void;
}
