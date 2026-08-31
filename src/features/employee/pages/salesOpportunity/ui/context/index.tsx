import { createContext, ReactNode, useCallback, useState } from "react";
import { ICtxValue } from "./interface";
import { getAllSalesOpportunity } from "../../services";

const SalesOpportunityCtx = createContext<ICtxValue | null>(null);

const SalesOpportunityProvider = ({ children }: { children: ReactNode }) => {
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [salesOpportunityList, setSalesOpportunityList] = useState<any>(false);
  const [selectedSalesOpportunity, setSelectedSalesOpportunity] =
    useState<any>();

  const getAllSalesOpportunityAsync = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAllSalesOpportunity({
        pageNumber,
        pageSize,
      });
      // console.log("--res:", res);
      setSalesOpportunityList(res);
      return res;
    } catch (err) {
      console.error("Error fetching sales opportunities:", err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [pageNumber, pageSize]);

  const value: ICtxValue = {
    states: {
      pageNumber,
      pageSize,
      isLoading,
      salesOpportunityList,
      selectedSalesOpportunity,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setIsLoading,
      setSalesOpportunityList,
      setSelectedSalesOpportunity,
    },
    handlers: { getAllSalesOpportunityAsync },
  };

  return <SalesOpportunityCtx value={value}>{children}</SalesOpportunityCtx>;
};

export { SalesOpportunityProvider, SalesOpportunityCtx };
