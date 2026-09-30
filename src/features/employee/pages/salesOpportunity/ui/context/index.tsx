import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ICtxValue,
  IProformaInvoicePreview,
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
  const [actions, setActions] = useState({ sendSms: false });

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
      setProformaInvoicePreview,
      setActions,
    },
    handlers: { getAllSalesOpportunityAsync, exportToExcelHandler },
  };

  return <SalesOpportunityCtx value={value}>{children}</SalesOpportunityCtx>;
};

export { SalesOpportunityProvider, SalesOpportunityCtx };
