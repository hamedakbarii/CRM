import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getCustomerNote,
  getCustomerNotes,
} from "@/shared/modules/customerNotes/services";

import { ICtxValue } from "./interface";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { IGetCustomerNotesResponse } from "@/shared/modules/customerNotes/services/models/getCustomerNotes";
import { IGetCustomerNoteResponse } from "@/shared/modules/customerNotes/services/models/getCustomerNote";

interface CustomerNotesProviderProps {
  customerInfo?: {
    id: number;
    name: string;
    picture: string | null;
  };
  employeeId?: number;
  children: React.ReactNode;
}

const CustomerNotesContext = createContext<ICtxValue | null>(null);

const CustomerNotesProvider = ({
  customerInfo,
  employeeId,
  children,
}: CustomerNotesProviderProps) => {
  const [customerNotesList, setCustomerNotesList] =
    useState<IGetCustomerNotesResponse | null>(null);
  const [customerNote, setCustomerNote] =
    useState<IGetCustomerNoteResponse | null>(null);
  const [selectedCustomerNote, setSelectedCustomerNote] = useState<
    IGetCustomerNotesResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [customer, setCustomer] = useState<IAutoCompleteUIOptions<
    string,
    number,
    never,
    string | null
  > | null>(
    customerInfo
      ? {
          label: customerInfo.name,
          value: customerInfo.id,
          picture: customerInfo.picture,
        }
      : null,
  );
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const {
    isPending: isGetCustomerNotesListLoading,
    onSubmit: getCustomerNotesList,
  } = useAbortableCall(
    async (values: { reset?: boolean }, { signal }) => {
      const { reset } = values;

      if (reset) {
        setCustomer(null);
        setPageNumber(1);
        setPageSize(25);
      }

      setSelectedCustomerNote(null);

      const CustomerId = customerInfo
        ? customerInfo.id
        : customer
          ? customer.value
          : undefined;
      if (!CustomerId) {
        setCustomerNotesList(null);
        return null;
      }

      const { data } = await getCustomerNotes(
        {
          EmployeeId: employeeId,
          PageNumber: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
        },
        CustomerId,
        { signal },
      );
      if (!data) return null;
      // console.log("data in the context", data)
      return data;
    },
    (data) => {
      setCustomerNotesList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_NOTES_LIST", error),
  );

  const { isPending: isGetCustomerNoteLoading, onSubmit: getCustomerNoteById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getCustomerNote(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setCustomerNote(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CUSTOMER_NOTE", error),
    );

  const isLoading = isGetCustomerNotesListLoading || isGetCustomerNoteLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customerNotesList,
      customerNote,
      customerInfo,
      employeeId,
      selectedCustomerNote,
      pageNumber,
      pageSize,
      customer,
      actions,
    },
    actions: {
      setSelectedCustomerNote,
      setCustomerNote,
      setPageNumber,
      setPageSize,
      setCustomer,
      setActions,
    },
    handlers: {
      getCustomerNotesList,
      getCustomerNoteById,
    },
  };

  return <CustomerNotesContext value={values}>{children}</CustomerNotesContext>;
};

export { CustomerNotesContext, CustomerNotesProvider };
