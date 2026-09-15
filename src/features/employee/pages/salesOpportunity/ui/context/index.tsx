import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ICtxValue, SalesOpportunityFilter } from "./interface";
import { getAllSalesOpportunity } from "../../services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import localStorageUtils from "@/shared/lib/utils/localStorage";

const SalesOpportunityCtx = createContext<ICtxValue | null>(null);
const FILTER_KEY = "opportunityFilter";

const getStageByFilter = (filter: SalesOpportunityFilter): number | null => {
  if (filter === "success") return 5;
  if (filter === "failed") return 6;
  return null;
};

const SalesOpportunityProvider = ({ children }: { children: ReactNode }) => {
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [salesOpportunityList, setSalesOpportunityList] = useState<any>(false);
  const [selectedSalesOpportunity, setSelectedSalesOpportunity] =
    useState<any>();
  const [opportunityFilter, setOpportunityFilter] =
    useState<SalesOpportunityFilter>(() => {
      const saved = localStorageUtils.getItem(
        FILTER_KEY,
      ) as SalesOpportunityFilter | null;
      return saved ?? "all";
    });
  const currentEmployeeId = useAppSelector(
    (state) => state.user.userInfo?.employeeId,
  );
  const opportunityFilterRef = useRef(opportunityFilter);
  const currentEmployeeIdRef = useRef(currentEmployeeId);

  opportunityFilterRef.current = opportunityFilter;
  currentEmployeeIdRef.current = currentEmployeeId;

  const getAllSalesOpportunityAsync = useCallback(
    async (values?: {
      reset?: boolean;
      employeeId?: number | null;
      salesOpportunityStage?: number | null;
    }) => {
      setIsLoading(true);
      try {
        const res = await getAllSalesOpportunity({
          pageNumber: values?.reset ? 1 : pageNumber,
          pageSize: values?.reset ? 25 : pageSize,
          employeeId:
            values?.employeeId !== undefined
              ? values.employeeId
              : opportunityFilterRef.current === "mine"
                ? currentEmployeeIdRef.current
                : null,
          salesOpportunityStage:
            values?.salesOpportunityStage !== undefined
              ? values.salesOpportunityStage
              : getStageByFilter(opportunityFilterRef.current),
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
    },
    [pageNumber, pageSize],
  );

  useEffect(() => {
    getAllSalesOpportunityAsync();
  }, [getAllSalesOpportunityAsync]);

  const value: ICtxValue = {
    states: {
      pageNumber,
      pageSize,
      isLoading,
      salesOpportunityList,
      selectedSalesOpportunity,
      opportunityFilter,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setIsLoading,
      setSalesOpportunityList,
      setSelectedSalesOpportunity,
      setOpportunityFilter,
    },
    handlers: { getAllSalesOpportunityAsync },
  };

  return <SalesOpportunityCtx value={value}>{children}</SalesOpportunityCtx>;
};

export { SalesOpportunityProvider, SalesOpportunityCtx };
