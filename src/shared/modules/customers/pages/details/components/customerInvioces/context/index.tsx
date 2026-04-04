// src/shared/modules/invoices/context/CustomerInvoicesContext.tsx

import { createContext, useState } from "react";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  IGetInvoiceResponse,
  InvoiceItem,
} from "@/shared/modules/customers/services/models/getCustomerInvoices";
import { getInvoices } from "@/shared/modules/customers/services";
import { ICtxValue } from "./interface";



interface CustomerInvoicesProviderProps {
  customerId: number;
  children: React.ReactNode;
}

const CustomerInvoicesContext = createContext<ICtxValue | null>(null);

const CustomerInvoicesProvider = ({
  customerId,
  children,
}: CustomerInvoicesProviderProps) => {
  const [invoicesList, setInvoicesList] =
    useState<IGetInvoiceResponse | null>(null);

  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(
    null
  );

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [invoiceNumber, setInvoiceNumber] = useState("");

  const [actions, setActions] = useState({
    add: false,
    edit: false,
    view: false,
  });

  const {
    isPending: isGetInvoicesListLoading,
    onSubmit: getInvoicesList,
  } = useAbortableCall(
    async (values: { reset?: boolean } = {}) => {
      const { reset } = values;

      if (reset) {
        setInvoiceNumber("");
        setPageNumber(1);
        setPageSize(25);
      }

      setSelectedInvoice(null);

      const response = await getInvoices({
        CustomerId: customerId,
       
      });

      if (!response?.data) return null;

      return response.data as IGetInvoiceResponse;
    },
    (data) => {
      setInvoicesList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_INVOICES_LIST", error)
  );

  const isLoading = isGetInvoicesListLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      invoicesList,
      customerId,
      selectedInvoice,
      pageNumber,
      pageSize,
      invoiceNumber,
      actions,
    },
    actions: {
      setSelectedInvoice,
      setPageNumber,
      setPageSize,
      setInvoiceNumber,
      setActions,
    },
    handlers: {
      getInvoicesList,
    },
  };

  return (
    <CustomerInvoicesContext.Provider value={values}>
      {children}
    </CustomerInvoicesContext.Provider>
  );
};

export { CustomerInvoicesContext, CustomerInvoicesProvider };