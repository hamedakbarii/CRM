import { Dispatch, SetStateAction } from "react";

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
}
interface IActions {
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  setSalesOpportunityList: Dispatch<SetStateAction<any>>;
  setSelectedSalesOpportunity: Dispatch<SetStateAction<any>>;
}
interface IHandlers {
  getAllSalesOpportunityAsync: any;
}

export { ICtxValue };
