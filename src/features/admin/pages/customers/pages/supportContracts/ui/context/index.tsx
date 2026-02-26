import { createContext, useState } from "react";
import { useParams } from "react-router-dom";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getSupportContracts } from "../../services";

import { ICtxValue } from "./interface";
import { IGetSupportContractsResponse } from "../../services/models/getSupportContracts";

const SupportContractsContext = createContext<ICtxValue | null>(null);

const SupportContractsProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { customerId } = useParams<{ customerId: string }>();
  const [supportContractsList, setSupportContractsList] =
    useState<IGetSupportContractsResponse | null>(null);
  const [selectedSupportContract, setSelectedSupportContract] = useState<
    IGetSupportContractsResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState("");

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

      const { data } = await getSupportContracts(
        {
          Q: !reset ? (name ? name : undefined) : undefined,
          CustomerId: Number(customerId),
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

  const isLoading = isGetSupportContractsListLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      supportContractsList,
      selectedSupportContract,
      pageNumber,
      pageSize,
      name
    },
    actions: {
      setSelectedSupportContract,
      setPageNumber,
      setPageSize,
      setName
    },
    handlers: {
      getSupportContractsList,
    },
  };

  return (
    <SupportContractsContext value={values}>{children}</SupportContractsContext>
  );
};

export { SupportContractsContext, SupportContractsProvider };
