// features/admin/pages/supportAndContracts/ui/context/interface.ts
import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";
import { IContract, IContractsResponse } from "../../../services/models/IContract";
import { Dispatch, SetStateAction } from "react";

export interface ICtxValue {
  states: {
    isLoading: boolean;
    supportContractsList: IContractsResponse | null;
    supportContract: IContract | null;
    selectedSupportContract: IContract | null;
    pageNumber: number;
    pageSize: number;
    name: string;
    // فیلترهای جدید
    customerId?: number;
    productId?: number;
    contractName: string;
    dueDateRange: DayRange;
    isActive?: boolean;
    status?: boolean;
    orderBy?: string;
    orderType?: 'asc' | 'desc';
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
    // اکشن‌های جدید
    setCustomerId: (id?: number) => void;
    setProductId: (id?: number) => void;
    setContractName: (name: string) => void;
    setDueDateRange: Dispatch<SetStateAction<DayRange>>;
    setIsActive: (active?: boolean) => void;
    setStatus: (status?: boolean) => void;
    setOrderBy: (orderBy?: string) => void;
    setOrderType: (orderType?: 'asc' | 'desc') => void;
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