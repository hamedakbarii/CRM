import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getSupportContract,
} from "@/shared/modules/supportContracts/services";

import { getSupportAndContracts } from "../../services";

import { ICtxValue } from "./interface";
import { IContract, IContractsResponse } from "../../services/models/IContract";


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
      }

      setSelectedSupportContract(null);

      const  data  = await getSupportAndContracts(
        {
          Q: !reset ? (name ? name : undefined) : undefined,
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
      console.log("a data" , data)
      return data;
    },
    (data) => {
      setSupportContract(data);
    },
    (error) => console.log("ERROR_IN_GETTING_SUPPORT_CONTRACT", error)
  );

  const isLoading =
    isGetSupportContractsListLoading || isGetSupportContractByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      supportContractsList,
      supportContract,
      // customerId,
      selectedSupportContract,
      pageNumber,
      pageSize,
      name,
      actions,
    },
    actions: {
      setSupportContract,
      setSelectedSupportContract,
      setPageNumber,
      setPageSize,
      setName,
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
