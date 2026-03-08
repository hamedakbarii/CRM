import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerActivity, getCustomerActivities } from "../../services";

import { ICtxValue } from "./interface";
import { IGetCustomerActivitiesResponse } from "../../services/models/getCustomerActivities";
import { IGetCustomerActivityResponse } from "../../services/models/getCustomerActivity";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

interface CustomerActivitiesProviderProps {
  customerId?: number;
  employeeId?: number;
  children: React.ReactNode;
}

const CustomerActivitiesContext = createContext<ICtxValue | null>(null);

const CustomerActivitiesProvider = ({
  customerId,
  employeeId,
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
        setPageNumber(1);
        setPageSize(25);
      }

      setSelectedCustomerActivity(null);

      const CustomerId = customerId
        ? Number(customerId)
        : !reset
        ? customer
          ? customer.value
          : undefined
        : undefined;

      const { data } = await getCustomerActivities(
        {
          CustomerId: CustomerId,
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
      selectedCustomerActivity,
      pageNumber,
      pageSize,
      customer,
      actions
    },
    actions: {
      setSelectedCustomerActivity,
      setCustomerActivity,
      setPageNumber,
      setPageSize,
      setCustomer,
      setActions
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
