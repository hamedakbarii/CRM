import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getContract, getContracts } from "../../services";

import { ICtxValue } from "./interface";
import { IGetContractsResponse } from "../../services/models/getContracts";
import { IGetContractResponse } from "../../services/models/getContract";

const ContractsContext = createContext<ICtxValue | null>(null);

const ContractsProvider = ({ children }: { children: React.ReactNode }) => {
  const [contractsList, setContractsList] =
    useState<IGetContractsResponse | null>(null);
  const [contract, setContract] = useState<IGetContractResponse | null>(null);
  const [selectedContract, setSelectedContract] = useState<
    IGetContractsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

  const { isPending: isGetContractsListLoading, onSubmit: getContractsList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedContract(null);

        const { data } = await getContracts(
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
        setContractsList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CONTRACTS_LIST", error)
    );

  const { isPending: isGetContractByIdLoading, onSubmit: getContractById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getContract(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setContract(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CONTRACT", error)
    );

  const isLoading = isGetContractsListLoading || isGetContractByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      contractsList,
      contract,
      selectedContract,
      pageNumber,
      pageSize,
      name,
    },
    actions: {
      setContract,
      setSelectedContract,
      setPageNumber,
      setPageSize,
      setName,
    },
    handlers: {
      getContractsList,
      getContractById,
    },
  };

  return <ContractsContext value={values}>{children}</ContractsContext>;
};

export { ContractsContext, ContractsProvider };
