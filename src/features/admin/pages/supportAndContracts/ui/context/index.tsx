import { createContext, useState } from "react";
import moment from "jalali-moment";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getSupportContract,
} from "@/shared/modules/supportContracts/services";

import { getSupportAndContracts } from "../../services";

import { ICtxValue } from "./interface";
import { IContract, IContractsResponse } from "../../services/models/IContract";
import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";


interface SupportContractsProviderProps {
  children: React.ReactNode;
}

const SupportContractsContext = createContext<ICtxValue | null>(null);

const SupportContractsProvider = ({
  children,
}: SupportContractsProviderProps) => {
  const [supportContractsList, setSupportContractsList] = useState<IContractsResponse | null>(null);
  const [supportContract, setSupportContract] = useState<IContract | null>(null);
  const [selectedSupportContract, setSelectedSupportContract] = useState<IContract | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

  // فیلترهای جدید اضافه شده
  const [customerId, setCustomerId] = useState<number | undefined>(undefined);
  const [productId, setProductId] = useState<number | undefined>(undefined);
  const [contractName, setContractName] = useState("");
  const [dueDateRange, setDueDateRange] = useState<DayRange>({
    from: null,
    to: null,
  });
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined);
  const [status, setStatus] = useState<boolean | undefined>(undefined);
  const [orderBy, setOrderBy] = useState<string | undefined>(undefined);
  const [orderType, setOrderType] = useState<'asc' | 'desc' | undefined>(undefined);

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const {
    isPending: isGetSupportContractsListLoading,
    onSubmit: getSupportContractsList,
  } = useAbortableCall(
    async (values: { reset?: boolean }, { signal }) => {
      const { reset } = values;

      if (reset) {
        setPageNumber(1);
        setPageSize(25);
        setName("");
        setCustomerId(undefined);
        setProductId(undefined);
        setContractName("");
        setDueDateRange({ from: null, to: null });
        setIsActive(undefined);
        setStatus(undefined);
        setOrderBy(undefined);
        setOrderType(undefined);
      }

      const { from, to } = dueDateRange;
      const StartDateFrom = !reset && from ? moment(
        `${from.year}/${from.month}/${from.day}`,
        "jYYYY/jMM/jDD"
      ).format("YYYY-M-D") : undefined;

      const EndDateTo = !reset && to ? moment(
        `${to.year}/${to.month}/${to.day}`,
        "jYYYY/jMM/jDD"
      ).format("YYYY-M-D") : undefined;

      setSelectedSupportContract(null);

      const data = await getSupportAndContracts(
        {
          Q: !reset ? (name ? name : undefined) : undefined,
          CustomerId: !reset ? customerId : undefined,
          ProductId: !reset ? productId : undefined,
          ContractName: !reset ? (contractName ? contractName : undefined) : undefined,
          StartDateFrom: StartDateFrom,
          EndDateTo: EndDateTo,
          IsActive: !reset ? isActive : undefined,
          Status: !reset ? status : undefined,
          OrderBy: !reset ? orderBy : undefined,
          OrderType: !reset ? orderType === "asc" ? "1" : "2" : undefined,
          PageNumber: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
        },
        { signal }
      );
      if (!data) return null;

      return data;
    },
    (data) => {
      setSupportContractsList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_SUPPORT_CONTRACTS_LIST", error)
  );

  const {
    isPending: isGetSupportContractByIdLoading,
    onSubmit: getSupportContractById,
  } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getSupportContract(id, { signal });
      if (!data) return null;
      console.log("a data", data);
      return data;
    },
    (data) => {
      setSupportContract(data);
    },
    (error) => console.log("ERROR_IN_GETTING_SUPPORT_CONTRACT", error)
  );

  const isLoading = isGetSupportContractsListLoading || isGetSupportContractByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      supportContractsList,
      supportContract,
      selectedSupportContract,
      pageNumber,
      pageSize,
      name,
      customerId,
      productId,
      contractName,
      dueDateRange,
      isActive,
      status,
      orderBy,
      orderType,
      actions,
    },
    actions: {
      setSupportContract,
      setSelectedSupportContract,
      setPageNumber,
      setPageSize,
      setName,
      setCustomerId,
      setProductId,
      setContractName,
      setDueDateRange,
      setIsActive,
      setStatus,
      setOrderBy,
      setOrderType,
      setActions,
    },
    handlers: {
      getSupportContractsList,
      getSupportContractById,
    },
  };

  return (
    <SupportContractsContext value={values}>{children}</SupportContractsContext>
  );
};

export { SupportContractsContext, SupportContractsProvider };