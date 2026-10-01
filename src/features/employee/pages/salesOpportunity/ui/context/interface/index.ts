import { Dispatch, SetStateAction } from "react";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

export type SalesOpportunityFilter = "all" | "mine" | "success" | "failed";
export interface ISalesOpportunitySearchFilters {
  Title: string;
  SalesDate: DayValue;
  Amount: string;
  SalesOpportunityStage: number | null;
  SalesOpportunitySource: number | null;
  SalesProbability: string;
  EmployeeId: number | null;
}

export interface IProformaInvoicePreview {
  id: number;
  data: string;
}

interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  pageNumber: number | undefined;
  pageSize: number | undefined;
  isLoading: boolean;
  salesOpportunityList: any;
  selectedSalesOpportunity: any;
  opportunityFilter: SalesOpportunityFilter;
  searchFilters: ISalesOpportunitySearchFilters;
  proformaInvoicePreview: IProformaInvoicePreview | null;
  actions: { sendSms: boolean; showSidebar: boolean };
}
interface IActions {
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  setSalesOpportunityList: Dispatch<SetStateAction<any>>;
  setSelectedSalesOpportunity: Dispatch<SetStateAction<any>>;
  setOpportunityFilter: Dispatch<SetStateAction<SalesOpportunityFilter>>;
  setSearchFilters: Dispatch<SetStateAction<ISalesOpportunitySearchFilters>>;
  setProformaInvoicePreview: Dispatch<
    SetStateAction<IProformaInvoicePreview | null>
  >;
  setActions: Dispatch<
    SetStateAction<{ sendSms: boolean; showSidebar: boolean }>
  >;
}
interface IHandlers {
  getAllSalesOpportunityAsync: (values?: {
    reset?: boolean;
    employeeId?: number | null;
    salesOpportunityStage?: number | null;
    clearFilters?: boolean;
  }) => Promise<any>;

  exportToExcelHandler: () => void;
}

interface ISalesOpportunityDetails {
  id: number;
  title: string;
  salesDate: Date;
  salesProbability: number;
  amount: number;
  opportunityAccountId: number;
  opportunityAccountName: string;
  salesOpportunityStage: number;
  employeeId: number;
  employeeName: string;
  salesOpportunitySource: number;
  nextStep: string;
  notes: [];
  openedActivities: [];
  closedActivities: [];
  contacts: [];
  prospectId: number;
  reasonsOfUnsuccessfulSale: {
    id: number;
    title: string;
    createDate: string;
  }[];
}

export { ICtxValue, ISalesOpportunityDetails };
