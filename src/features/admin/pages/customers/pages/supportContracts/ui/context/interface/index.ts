import { Dispatch, SetStateAction } from "react";
import { IGetSupportContractsResponse } from "../../../services/models/getSupportContracts";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  supportContractsList: IGetSupportContractsResponse | null;
  selectedSupportContract: IGetSupportContractsResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
}
interface IActions {
  setSelectedSupportContract: Dispatch<
    SetStateAction<IGetSupportContractsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getSupportContractsList: (values: { reset?: boolean }) => void;
}
