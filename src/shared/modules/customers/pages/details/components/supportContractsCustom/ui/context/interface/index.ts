import { Dispatch, SetStateAction } from "react";
import { IGetSupportContractsResponse } from "@/shared/modules/supportContracts/services/models/getSupportContracts";
import { IGetSupportContractResponse } from "@/shared/modules/supportContracts/services/models/getSupportContract";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  supportContractsList: IGetSupportContractsResponse | null;
  supportContract: IGetSupportContractResponse | null;
  selectedSupportContract: IGetSupportContractsResponse["list"][number] | null;
  customerId: number;
  pageNumber: number;
  pageSize: number;
  name: string;
  actions: {
    add: boolean;
    edit: boolean;
  };
}
interface IActions {
  setSupportContract: Dispatch<
    SetStateAction<IGetSupportContractResponse | null>
  >;
  setSelectedSupportContract: Dispatch<
    SetStateAction<IGetSupportContractsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
  setActions: Dispatch<
    SetStateAction<{
      add: boolean;
      edit: boolean;
    }>
  >;
}
interface IHandlers {
  getSupportContractsList: (values: { reset?: boolean }) => void;
  getSupportContractById: (id: number) => void;
}
