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
  actions: {
    sendSms: boolean;
  };
}

interface IActions {
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setSelectedSalesProspect: Dispatch<
    SetStateAction<IGetSalesProspectList | null>
  >;
  setActions: Dispatch<SetStateAction<{ sendSms: boolean }>>;
}

interface IHandlers {
  addSalesProspect: () => void;
  getSalesProspectList: (values: { reset?: boolean }) => void;
}
