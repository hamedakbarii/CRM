/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/refs */
import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import moment from "jalali-moment";
import {
  ICtxValue,
  IProformaInvoicePreview,
  ISalesOpportunitySearchFilters,
  SalesOpportunityFilter,
} from "./interface";
import { exportToExcel, getAllSalesOpportunity } from "../../services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import toast from "react-hot-toast";

const SalesOpportunityCtx = createContext<ICtxValue | null>(null);
const FILTER_KEY = "opportunityFilter";

const getStageByFilter = (filter: SalesOpportunityFilter): number | null => {
  if (filter === "success") return 5;
  if (filter === "failed") return 6;
  return null;
};

const emptySearchFilters: ISalesOpportunitySearchFilters = {
  Title: "",
  SalesDate: null,
  Amount: "",
  SalesOpportunityStage: null,
  SalesOpportunitySource: null,
  SalesProbability: "",
  EmployeeId: null,
};

const SalesOpportunityProvider = ({ children }: { children: ReactNode }) => {
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [salesOpportunityList, setSalesOpportunityList] = useState<any>(false);
  const [selectedSalesOpportunity, setSelectedSalesOpportunity] =
    useState<any>();
  const [proformaInvoicePreview, setProformaInvoicePreview] =
    useState<IProformaInvoicePreview | null>(null);
  const [opportunityFilter, setOpportunityFilter] =
    useState<SalesOpportunityFilter>(() => {
      const saved = localStorageUtils.getItem(
        FILTER_KEY,
      ) as SalesOpportunityFilter | null;
      return saved ?? "all";
    });
  const [searchFilters, setSearchFilters] =
    useState<ISalesOpportunitySearchFilters>(emptySearchFilters);
  const [actions, setActions] = useState({
    sendSms: false,
    showSidebar: false,
  });

  const currentEmployeeId = useAppSelector(
    (state) => state.user.userInfo?.employeeId,
  );

  const opportunityFilterRef = useRef(opportunityFilter);
  const currentEmployeeIdRef = useRef(currentEmployeeId);
  const searchFiltersRef = useRef(searchFilters);

  opportunityFilterRef.current = opportunityFilter;
  currentEmployeeIdRef.current = currentEmployeeId;
  searchFiltersRef.current = searchFilters;

  const getAllSalesOpportunityAsync = useCallback(
    async (values?: {
      reset?: boolean;
      employeeId?: number | null;
      salesOpportunityStage?: number | null;
      clearFilters?: boolean;
    }) => {
      setIsLoading(true);
      try {
        const filters = values?.clearFilters
          ? emptySearchFilters
          : searchFiltersRef.current;
        if (values?.clearFilters) setSearchFilters(emptySearchFilters);

        const salesDate = filters.SalesDate
          ? moment
              .from(
                `${filters.SalesDate.year}/${filters.SalesDate.month}/${filters.SalesDate.day}`,
                "fa",
                "YYYY/M/D",
              )
              .format("YYYY-M-D")
          : undefined;

        const res = await getAllSalesOpportunity({
          pageNumber: values?.reset ? 1 : pageNumber,
          pageSize: values?.reset ? 25 : pageSize,
          title: filters.Title || undefined,
          salesDate,
          amount: filters.Amount ? Number(filters.Amount) : undefined,
          salesProbability: filters.SalesProbability
            ? Number(filters.SalesProbability)
            : undefined,
          salesOpportunitySource: filters.SalesOpportunitySource ?? undefined,
          employeeId:
            values?.employeeId !== undefined
              ? values.employeeId
              : (filters.EmployeeId ??
                (opportunityFilterRef.current === "mine"
                  ? currentEmployeeIdRef.current
                  : null)),
          salesOpportunityStage:
            values?.salesOpportunityStage !== undefined
              ? values.salesOpportunityStage
              : (filters.SalesOpportunityStage ??
                getStageByFilter(opportunityFilterRef.current)),
        });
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

  const exportToExcelHandler = async () => {
    setIsLoading(true);
    try {
      const blob = await exportToExcel({
        employeeId:
          opportunityFilterRef.current === "mine"
            ? currentEmployeeIdRef.current
            : null,
        salesOpportunityStage: getStageByFilter(opportunityFilterRef.current),
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `sales-opportunities-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("ERROR_IN_EXPORT_EXCEL", error);
      toast.error("خطا در دریافت خروجی اکسل");
    } finally {
      setIsLoading(false);
    }
  };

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
      searchFilters,
      proformaInvoicePreview,
      actions,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setIsLoading,
      setSalesOpportunityList,
      setSelectedSalesOpportunity,
      setOpportunityFilter,
      setSearchFilters,
      setProformaInvoicePreview,
      setActions,
    },
    handlers: {
      getAllSalesOpportunityAsync,
      exportToExcelHandler,
    },
  };

  return <SalesOpportunityCtx value={value}>{children}</SalesOpportunityCtx>;
};

export { SalesOpportunityProvider, SalesOpportunityCtx };
