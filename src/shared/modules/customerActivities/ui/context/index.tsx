import moment from "jalali-moment";
import { createContext, useEffect, useEffectEvent, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerActivity, getCustomerActivities } from "../../services";

import { ICtxValue } from "./interface";
import { IGetCustomerActivitiesResponse } from "../../services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "../../services/models/getCustomerActivity";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

interface CustomerActivitiesProviderProps {
  customerId?: number;
  employee?: {
    id: number;
    name: string;
  };
  type?: ActivityType;
  status?: ActivityStatus;
  completionTime?: string;
  children: React.ReactNode;
  onActivityChange?: () => void;
}

const CustomerActivitiesContext = createContext<ICtxValue | null>(null);

const CustomerActivitiesProvider = ({
  customerId,
  employee,
  type,
  status,
  completionTime,
  children,
  onActivityChange,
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
    type ?? null,
  );
  const [activityStatus, setActivityStatus] = useState<ActivityStatus | null>(
    status ?? null,
  );
  const [activityCompletionTime, setActivityCompletionTime] =
    useState<DayValue>(
      completionTime ? convertISOToDayValue(completionTime) : null,
    );
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const updateActivityCompletionTime = useEffectEvent(
    (date: DayValue | null) => {
      setActivityCompletionTime(date);
    },
  );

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
      if (!CustomerId) {
        setCustomerActivitiesList(null);
        return null;
      }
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
      const CompletionTime = activityCompletionTime
        ? moment(
            `${activityCompletionTime.year}/${activityCompletionTime.month}/${activityCompletionTime.day}`,
            "jYYYY/jMM/jDD",
          ).format("YYYY-MM-DD")
        : undefined;
      const { data } = await getCustomerActivities(
        {
          CustomerId,
          EmployeeId: employee?.id,
          Type,
          ActivityStatus: Status,
          CompletionTime,
          PageNumber: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
        },
        CustomerId,
        { signal },
      );
      if (!data) return null;

      return data;
    },
    (data) => {
      setCustomerActivitiesList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITIES_LIST", error),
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
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITY", error),
  );

  useEffect(() => {
    getCustomerActivitiesList({});
  }, [activityCompletionTime]);
  useEffect(() => {
    updateActivityCompletionTime(
      completionTime ? convertISOToDayValue(completionTime) : null,
    );
  }, [completionTime]);

  const isLoading =
    isGetCustomerActivitiesListLoading || isGetCustomerActivityLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customerActivitiesList,
      customerActivity,
      employee,
      customerId,
      type,
      selectedCustomerActivity,
      pageNumber,
      pageSize,
      customer,
      actions,
      activityType,
      activityStatus,
      activityCompletionTime,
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
      setActivityCompletionTime,
    },
    handlers: {
      getCustomerActivitiesList,
      getCustomerActivityById,
    },
    onActivityChange,
  };

  return (
    <CustomerActivitiesContext value={values}>
      {children}
    </CustomerActivitiesContext>
  );
};

export { CustomerActivitiesContext, CustomerActivitiesProvider };
