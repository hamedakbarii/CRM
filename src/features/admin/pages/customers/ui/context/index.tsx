import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomer, getCustomers } from "../../services";

import { ICtxValue } from "./interface";
import { IGetCustomersResponse } from "../../services/models/getCustomers";
import { IGetCustomerResponse } from "../../services/models/getCustomer";

const CustomersContext = createContext<ICtxValue | null>(null);

const CustomersProvider = ({ children }: { children: React.ReactNode }) => {
  const [customersList, setCustomersList] =
    useState<IGetCustomersResponse | null>(null);
  const [customer, setCustomer] = useState<IGetCustomerResponse | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<
    IGetCustomersResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

  const { isPending: isGetCustomersListLoading, onSubmit: getCustomersList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedCustomer(null);

        const { data } = await getCustomers(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setCustomersList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CUSTOMERS_LIST", error)
    );

  const { isPending: isGetCustomerByIdLoading, onSubmit: getCustomerById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getCustomer(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setCustomer(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CUSTOMER", error)
    );

  const isLoading = isGetCustomersListLoading || isGetCustomerByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customersList,
      customer,
      selectedCustomer,
      pageNumber,
      pageSize,
      name,
    },
    actions: {
      setCustomer,
      setSelectedCustomer,
      setPageNumber,
      setPageSize,
      setName,
    },
    handlers: {
      getCustomersList,
      getCustomerById,
    },
  };

  return <CustomersContext value={values}>{children}</CustomersContext>;
};

export { CustomersContext, CustomersProvider };
