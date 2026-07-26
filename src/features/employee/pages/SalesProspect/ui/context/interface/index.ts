import { Dispatch, SetStateAction } from "react";
import {
  IGetSalesProspectList,
  IGetSalesProspectResponse,
} from "../../../services/types";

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
}

interface IActions {
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setSelectedSalesProspect: Dispatch<
    SetStateAction<IGetSalesProspectList | null>
  >;
}

interface IHandlers {
  addSalesProspect: () => void;
  getSalesProspectList: (values: { reset?: boolean }) => void;
}
