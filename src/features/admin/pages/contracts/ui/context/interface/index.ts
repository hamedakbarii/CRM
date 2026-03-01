import { Dispatch, SetStateAction } from "react";
import { IGetContractsResponse } from "../../../services/models/getContracts";
import { IGetContractResponse } from "../../../services/models/getContract";

export interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  contractsList: IGetContractsResponse | null;
  contract: IGetContractResponse | null;
  selectedContract: IGetContractsResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
}
interface IActions {
  setContract: Dispatch<SetStateAction<IGetContractResponse | null>>;
  setSelectedContract: Dispatch<
    SetStateAction<IGetContractsResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;
}
interface IHandlers {
  getContractsList: (values: { reset?: boolean }) => void;
  getContractById: (id: number) => void;
}
