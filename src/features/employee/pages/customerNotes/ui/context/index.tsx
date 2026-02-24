import { createContext, useState } from "react";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerNotes } from "../../services";

import { ICtxValue } from "./interface";
import { IGetCustomerNotesResponse } from "../../services/models/getCustomerNotes";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";

const CustomerNotesContext = createContext<ICtxValue | null>(null);

const CustomerNotesProvider = ({ children }: { children: React.ReactNode }) => {
  const { userInfo } = useAppSelector((s) => s.user);

  const [customerNotesList, setCustomerNotesList] =
    useState<IGetCustomerNotesResponse | null>(null);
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
      if (!userInfo) return null;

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
          EmployeeId: userInfo.userId,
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

  const isLoading = isGetCustomerNotesListLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customerNotesList,
      selectedCustomerNote,
      pageNumber,
      pageSize,
      customer,
    },
    actions: {
      setSelectedCustomerNote,
      setPageNumber,
      setPageSize,
      setCustomer,
    },
    handlers: {
      getCustomerNotesList,
    },
  };

  return <CustomerNotesContext value={values}>{children}</CustomerNotesContext>;
};

export { CustomerNotesContext, CustomerNotesProvider };
