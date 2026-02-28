import { createContext, useState } from "react";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerNote, getCustomerNotes } from "../../services";

import { ICtxValue } from "./interface";
import { IGetCustomerNotesResponse } from "../../services/models/getCustomerNotes";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { IGetCustomerNoteResponse } from "../../services/models/getCustomerNote";

const CustomerNotesContext = createContext<ICtxValue | null>(null);

const CustomerNotesProvider = ({ children }: { children: React.ReactNode }) => {
  const { userInfo } = useAppSelector((s) => s.user);

  const [customerNotesList, setCustomerNotesList] =
    useState<IGetCustomerNotesResponse | null>(null);
  const [customerNote, setCustomerNote] =
    useState<IGetCustomerNoteResponse | null>(null);
  const [selectedCustomerNote, setSelectedCustomerNote] = useState<
    IGetCustomerNotesResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [customer, setCustomer] = useState<ICustomAutoCompleteOptions<
    string,
    number,
    never,
    string | null
  > | null>(null);

  const {
    isPending: isGetCustomerNotesListLoading,
    onSubmit: getCustomerNotesList,
  } = useAbortableCall(
    async (values: { reset?: boolean }, { signal }) => {
      if (!userInfo?.employeeId) return null;

      const { reset } = values;

      if (reset) {
        setCustomer(null);
        setPageNumber(1);
        setPageSize(25);
      }

      setSelectedCustomerNote(null);

      const { data } = await getCustomerNotes(
        {
          CustomerId: !reset
            ? customer
              ? customer.value
              : undefined
            : undefined,
          EmployeeId: userInfo.employeeId,
          PageNumber: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
        },
        { signal }
      );
      if (!data) return null;

      return data;
    },
    (data) => {
      setCustomerNotesList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_NOTES_LIST", error)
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
      (error) => console.log("ERROR_IN_GETTING_CUSTOMER_NOTE", error)
    );

  const isLoading = isGetCustomerNotesListLoading || isGetCustomerNoteLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customerNotesList,
      customerNote,
      selectedCustomerNote,
      pageNumber,
      pageSize,
      customer,
    },
    actions: {
      setSelectedCustomerNote,
      setCustomerNote,
      setPageNumber,
      setPageSize,
      setCustomer,
    },
    handlers: {
      getCustomerNotesList,
      getCustomerNoteById,
    },
  };

  return <CustomerNotesContext value={values}>{children}</CustomerNotesContext>;
};

export { CustomerNotesContext, CustomerNotesProvider };
