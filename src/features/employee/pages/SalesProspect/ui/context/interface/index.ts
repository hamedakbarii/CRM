import { Dispatch, SetStateAction } from "react";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import {
  IGetSalesProspectList,
  IGetSalesProspectResponse,
} from "../../../services/types";

export interface ISalesProspectSearchFilters {
  Title: string;
  TargetFullName: string;
  ProductId: number | null;
  PositionInOrganization: number | null;
  CellPhoneNumber: string;
  TelephoneNumber: string;
  Source: number | null;
  SalesProspectsStatus: number | null;
  SalesProspectCreateReason: number | null;
  Rank: number | null;
  EmployeeId: number | null;
  IranCityId: number | null;
  TargetCompany: string;
  MarketerName: string;
  Converted: boolean | null;
  FromDate: DayValue;
  ToDate: DayValue;
}

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  pageNumber: number;
  pageSize: number;
  salesProspectList: IGetSalesProspectResponse;
  selectedSalesProspect: IGetSalesProspectList | null;
  isLoading: boolean;
  productsList: any;
  onlyMyProspects: boolean;
  searchFilters: ISalesProspectSearchFilters;
  actions: {
    sendSms: boolean;
    showSidebar: boolean;
  };
}

interface IActions {
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setSelectedSalesProspect: Dispatch<
    SetStateAction<IGetSalesProspectList | null>
  >;
  setActions: Dispatch<
    SetStateAction<{ sendSms: boolean; showSidebar: boolean }>
  >;
  setOnlyMyProspects: Dispatch<SetStateAction<boolean>>;
  setSearchFilters: Dispatch<SetStateAction<ISalesProspectSearchFilters>>;
}

interface IHandlers {
  addSalesProspect: () => void;
  getSalesProspectList: (values: {
    reset?: boolean;
    clearFilters?: boolean;
    employeeId?: number | null;
  }) => void;
  exportToExcelHandler: () => void;
}
