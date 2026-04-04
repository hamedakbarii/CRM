import { IGetCustomerActivitiesResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivity";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

export interface ICtxValue {
  states: {
    isLoading: boolean;
    customerActivitiesList: IGetCustomerActivitiesResponse | null;
    customerActivity: IGetCustomerActivityResponse | null;
    employee?: {
      id: number;
      name: string;
    };
    customerId?: number;
    type?: ActivityType;
    status?: ActivityStatus;
    selectedCustomerActivity: IGetCustomerActivitiesResponse["list"][number] | null;
    pageNumber: number;
    pageSize: number;
    customer: IAutoCompleteUIOptions<string, number, never, string | null> | null;
    actions: {
      add: boolean;
      edit: boolean;
    };
  };
  actions: {
    setSelectedCustomerActivity: React.Dispatch<
      React.SetStateAction<IGetCustomerActivitiesResponse["list"][number] | null>
    >;
    setCustomerActivity: React.Dispatch<
      React.SetStateAction<IGetCustomerActivityResponse | null>
    >;
    setPageNumber: React.Dispatch<React.SetStateAction<number>>;
    setPageSize: React.Dispatch<React.SetStateAction<number>>;
    setCustomer: React.Dispatch<
      React.SetStateAction<
        IAutoCompleteUIOptions<string, number, never, string | null> | null
      >
    >;
    setActions: React.Dispatch<
      React.SetStateAction<{
        add: boolean;
        edit: boolean;
      }>
    >;
  };
  handlers: {
    getCustomerActivitiesList: (
      values: { reset?: boolean },
      options?: { signal?: AbortSignal }
    ) => void;
    getCustomerActivityById: (
      id: number,
      options?: { signal?: AbortSignal }
    ) => void;
  };
  onActivityChange?: () => void;
}