import { createContext, useState } from "react";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import {
  getCustomerActivities,
  getCustomerActivity,
} from "@/shared/modules/customerActivities/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { ICtxValue } from "./interface";
import { IGetCustomerActivitiesResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivity";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

interface CustomerActivitiesProviderProps {
  customerId?: number;
  employee?: {
    id: number;
    name: string;
  };
  type?: ActivityType;
  status?: ActivityStatus;
  children: React.ReactNode;
  onActivityChange?: () => void;
}

const CustomerActivitiesContext = createContext<ICtxValue | null>(null);

const CustomerActivitiesProvider = ({
  customerId,
  employee,
  type,
  status,
  children,
  onActivityChange,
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
  const [customer, setCustomer] = useState<IAutoCompleteUIOptions<
    string,
    number,
    never,
    string | null
  > | null>(null);
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const {
    isPending: isGetCustomerActivitiesListLoading,
    onSubmit: getCustomerActivitiesList,
  } = useAbortableCall(
    async (values: { reset?: boolean }, { signal }) => {
      if (!hasAuthToken) {
        setCustomerActivitiesList(null);
        return null;
      }

      const { reset } = values;
      if (reset) {
        setCustomer(null);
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
      const { data } = await getCustomerActivities(
        {
          CustomerId,
          EmployeeId: employee?.id,
          Type: type,
          ActivityStatus: status,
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
      status,
      selectedCustomerActivity,
      pageNumber,
      pageSize,
      customer,
      actions,
    },
    actions: {
      setSelectedCustomerActivity,
      setCustomerActivity,
      setPageNumber,
      setPageSize,
      setCustomer,
      setActions,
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
