// features/admin/pages/supportAndContracts/ui/context/interface.ts
import { IContract, IContractsResponse } from "../../../services/models/IContract";

export interface ICtxValue {
  states: {
    isLoading: boolean;
    supportContractsList: IContractsResponse | null;
    supportContract: IContract | null;
    selectedSupportContract: IContract | null;
    pageNumber: number;
    pageSize: number;
    name: string;
    actions: {
      add: boolean;
      edit: boolean;
    };
  };
  actions: {
    setSupportContract: (contract: IContract | null) => void;
    setSelectedSupportContract: (contract: IContract | null) => void;
    setPageNumber: (page: number) => void;
    setPageSize: (size: number) => void;
    setName: (name: string) => void;
    setActions: React.Dispatch<React.SetStateAction<{
      add: boolean;
      edit: boolean;
    }>>;
  };
  handlers: {
     getSupportContractsList: (values: { reset?: boolean }) => void;
    getSupportContractById: (id: number) => void;
  };
}