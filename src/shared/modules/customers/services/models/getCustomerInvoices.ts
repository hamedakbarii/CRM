import { IPagination } from "@/shared/constants/types";

interface InvoiceItem {
  id: number;
  productId: number;
  productName: string;
  contractSupportId: number;
  contractSupportName: string;
  quantity: number;
  unitPrice: number;
}

interface IGetInvoiceResponse {
  id: number;
  date: string;
  payAmount: number;
  invoiceNumber: string;
  customerId: number;
  customerName: string;
  items: InvoiceItem[];
  pagination :IPagination
}
interface IGetInvoicesParams {
    Q?:string;
    CustomerId? :number ; 
    ProductId? : number;
    ContractSupportId ? : number ; 
    PageNumber? : number ; 
    PageSize ?: number ; 


}

export {InvoiceItem , IGetInvoiceResponse , IGetInvoicesParams}
