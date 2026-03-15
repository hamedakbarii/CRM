import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getCustomerContact,
  getCustomerContacts,
} from "@/shared/modules/customerContacts/services";

import { ICtxValue } from "./interface";
import { IGetCustomerContactsResponse } from "@/shared/modules/customerContacts/services/models/getCustomerContacts";
import { IGetCustomerContactResponse } from "@/shared/modules/customerContacts/services/models/getCustomerContact";

interface CustomerContactsProviderProps {
  customerId: number;
  children: React.ReactNode;
}

const CustomerContactsContext = createContext<ICtxValue | null>(null);

const CustomerContactsProvider = ({
  customerId,
  children,
}: CustomerContactsProviderProps) => {
  const [customerContactsList, setCustomerContactsList] =
    useState<IGetCustomerContactsResponse | null>(null);
  const [customerContact, setCustomerContact] =
    useState<IGetCustomerContactResponse | null>(null);
  const [selectedCustomerContact, setSelectedCustomerContact] = useState<
    IGetCustomerContactsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const {
    isPending: isGetCustomerContactsListLoading,
    onSubmit: getCustomerContactsList,
  } = useAbortableCall(
    async (values: { reset?: boolean }, { signal }) => {
      const { reset } = values;

      if (reset) {
        setName("");
        setPageNumber(1);
        setPageSize(25);
      }

      setSelectedCustomerContact(null);

      const { data } = await getCustomerContacts(
        {
          Q: !reset ? (name ? name : undefined) : undefined,
          CustomerId: customerId,
          PageNumber: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
        },
        { signal }
      );
      if (!data) return null;

      return data;
    },
    (data) => {
      setCustomerContactsList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_CONTACT_LIST", error)
  );

  const {
    isPending: isGetCustomerContactLoading,
    onSubmit: getCustomerContactById,
  } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getCustomerContact(id, { signal });
      if (!data) return null;

      return data;
    },
    (data) => {
      setCustomerContact(data);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_CONTACT", error)
  );

  const isLoading =
    isGetCustomerContactsListLoading || isGetCustomerContactLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customerContactsList,
      customerContact,
      customerId,
      selectedCustomerContact,
      pageNumber,
      pageSize,
      name,
      actions,
    },
    actions: {
      setSelectedCustomerContact,
      setCustomerContact,
      setPageNumber,
      setPageSize,
      setName,
      setActions,
    },
    handlers: {
      getCustomerContactsList,
      getCustomerContactById,
    },
  };

  return (
    <CustomerContactsContext value={values}>{children}</CustomerContactsContext>
  );
};

export { CustomerContactsContext, CustomerContactsProvider };
