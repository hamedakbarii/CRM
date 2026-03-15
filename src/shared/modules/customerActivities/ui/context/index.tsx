import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerActivity, getCustomerActivities } from "../../services";

import { ICtxValue } from "./interface";
import { IGetCustomerActivitiesResponse } from "../../services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "../../services/models/getCustomerActivity";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

interface CustomerActivitiesProviderProps {
  customerId?: number;
  employeeId?: number;
  type?: ActivityType;
  status?: ActivityStatus;
  children: React.ReactNode;
}

const CustomerActivitiesContext = createContext<ICtxValue | null>(null);

const CustomerActivitiesProvider = ({
  customerId,
  employeeId,
  type,
  status,
  children,
}: CustomerActivitiesProviderProps) => {
  const [customerActivitiesList, setCustomerActivitiesList] =
    useState<IGetCustomerActivitiesResponse | null>(null);
  const [customerActivity, setCustomerActivity] =
    useState<IGetCustomerActivityResponse | null>(null);
  const [selectedCustomerActivity, setSelectedCustomerActivity] = useState<
    IGetCustomerActivitiesResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [customer, setCustomer] = useState<IAutoCompleteUIOptions<
    string,
    number,
    never,
    string | null
  > | null>(null);
  const [activityType, setActivityType] = useState<ActivityType | null>(
    type ?? null
  );
  const [activityStatus, setActivityStatus] = useState<ActivityStatus | null>(
    status ?? null
  );
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const {
    isPending: isGetCustomerActivitiesListLoading,
    onSubmit: getCustomerActivitiesList,
  } = useAbortableCall(
    async (values: { reset?: boolean }, { signal }) => {
      const { reset } = values;

      if (reset) {
        setCustomer(null);
        setActivityType(type ?? null);
        setPageNumber(1);
        setPageSize(25);
      }

      setSelectedCustomerActivity(null);

      const CustomerId = customerId
        ? customerId
        : !reset
        ? customer
          ? customer.value
          : undefined
        : undefined;
      const Type =
        type !== undefined
          ? type
          : !reset
          ? activityType !== null
            ? activityType
            : undefined
          : undefined;
      const Status =
        status !== undefined
          ? status
          : !reset
          ? activityStatus !== null
            ? activityStatus
            : undefined
          : undefined;

      const { data } = await getCustomerActivities(
        {
          CustomerId,
          Employee: employeeId,
          Type,
          Status,
          PageNumber: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
        },
        { signal }
      );
      if (!data) return null;

      return data;
    },
    (data) => {
      setCustomerActivitiesList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITIES_LIST", error)
  );

  const {
    isPending: isGetCustomerActivityLoading,
    onSubmit: getCustomerActivityById,
  } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getCustomerActivity(id, { signal });
      if (!data) return null;

      return data;
    },
    (data) => {
      setCustomerActivity(data);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITY", error)
  );

  const isLoading =
    isGetCustomerActivitiesListLoading || isGetCustomerActivityLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customerActivitiesList,
      customerActivity,
      employeeId,
      customerId,
      type,
      selectedCustomerActivity,
      pageNumber,
      pageSize,
      customer,
      actions,
      activityType,
      activityStatus,
    },
    actions: {
      setSelectedCustomerActivity,
      setCustomerActivity,
      setPageNumber,
      setPageSize,
      setCustomer,
      setActions,
      setActivityType,
      setActivityStatus,
    },
    handlers: {
      getCustomerActivitiesList,
      getCustomerActivityById,
    },
  };

  return (
    <CustomerActivitiesContext value={values}>
      {children}
    </CustomerActivitiesContext>
  );
};

export { CustomerActivitiesContext, CustomerActivitiesProvider };
