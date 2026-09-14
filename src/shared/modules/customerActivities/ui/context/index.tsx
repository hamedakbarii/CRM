/* eslint-disable react-hooks/set-state-in-effect */
import { createContext, useEffect, useEffectEvent, useState } from "react";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerActivity, getActivityList } from "../../services";

import { ICtxValue } from "./interface";
import { IGetCustomerActivitiesResponse } from "../../services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "../../services/models/getCustomerActivity";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import {
  convertISOToDayValue,
  dateObjectToQueryString,
} from "@/shared/lib/helper/dateTimeHelper";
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
  initialFetch?: boolean;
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
  initialFetch = true,
}: CustomerActivitiesProviderProps) => {
  const userToken = useAppSelector((state) => state.user.token);
  const hasAuthToken = !!userToken?.token;

  const [customerActivitiesList, setCustomerActivitiesList] =
    useState<IGetCustomerActivitiesResponse | null>(null);
  const [customerActivity, setCustomerActivity] =
    useState<IGetCustomerActivityResponse | null>(null);
  const [selectedCustomerActivity, setSelectedCustomerActivity] = useState<
    IGetCustomerActivitiesResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);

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
    async (values: { reset?: boolean }) => {
      if (!hasAuthToken) {
        setCustomerActivitiesList(null);
        return null;
      }

      const { reset } = values;

      if (reset) {
        setActivityType(type ?? null);
        setPageNumber(1);
        setPageSize(25);
      }

      setSelectedCustomerActivity(null);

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

      const { data } = await getActivityList({
        EmployeeId: employee?.id,
        Type,
        ActivityStatus: Status,
        CompletionTime: activityCompletionTime
          ? dateObjectToQueryString(activityCompletionTime)
          : undefined,
        PageNumber: !reset ? pageNumber : 1,
        PageSize: !reset ? pageSize : 25,
      });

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
    if (!initialFetch) return;

    if (!hasAuthToken) {
      setCustomerActivitiesList(null);
      return;
    }

    getCustomerActivitiesList({});
  }, [activityCompletionTime, hasAuthToken, initialFetch]);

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
