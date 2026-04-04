import { IGetInvoiceResponse, InvoiceItem } from "@/shared/modules/customers/services/models/getCustomerInvoices";

interface ICtxValue {
  states: {
    isLoading: boolean;
    invoicesList: IGetInvoiceResponse | null;
    selectedInvoice: InvoiceItem | null;
    customerId: number;
    pageNumber: number;
    pageSize: number;
    invoiceNumber: string;
    actions: {
      add: boolean;
      edit: boolean;
      view: boolean;
    };
  };
  actions: {
    setSelectedInvoice: (invoice: InvoiceItem | null) => void;
    setPageNumber: (page: number) => void;
    setPageSize: (size: number) => void;
    setInvoiceNumber: (invoiceNumber: string) => void;
    setActions: (
      actions: { add: boolean; edit: boolean; view: boolean }
    ) => void;
  };
  handlers: {
    getInvoicesList: (values: { reset?: boolean }) => void;
  };
}
export {ICtxValue}