import { createContext, useEffect, useState } from "react";
import moment from "jalali-moment";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { ICtxValue, ISalesProspectSearchFilters } from "./interface";
import { exportToExcel, getAllSalesProspect } from "../../services";
import {
  IGetSalesProspectList,
  IGetSalesProspectResponse,
} from "../../services/types";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { UserInfo } from "@/shared/modules/customers/pages/shared/ui/userInfo";
import { getProductsSelectList } from "@/shared/services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import toast from "react-hot-toast";

const SalesProspectCtx = createContext<ICtxValue | null>(null);

const emptySearchFilters: ISalesProspectSearchFilters = {
  Title: "",
  TargetFullName: "",
  ProductId: null,
  PositionInOrganization: null,
  CellPhoneNumber: "",
  TelephoneNumber: "",
  Source: null,
  SalesProspectsStatus: null,
  SalesProspectCreateReason: null,
  Rank: null,
  EmployeeId: null,
  IranCityId: null,
  TargetCompany: "",
  MarketerName: "",
  Converted: null,
  FromDate: null,
  ToDate: null,
};

const toApiDateTime = (date: DayValue, endOfDay = false) => {
  if (!date) return undefined;

  const parsedDate = moment(
    `${date.year}/${date.month}/${date.day}`,
    "jYYYY/jMM/jDD",
  );

  return (endOfDay ? parsedDate.endOf("day") : parsedDate).toISOString();
};

const SalesProspectProvider = ({ children }: { children: React.ReactNode }) => {
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [salesProspectList, setSalesProspectList] =
    useState<IGetSalesProspectResponse>({} as IGetSalesProspectResponse);
  const [selectedSalesProspect, setSelectedSalesProspect] =
    useState<IGetSalesProspectList | null>(null);
  const [productsList, setProductsList] = useState<any>();
  const [onlyMyProspects, setOnlyMyProspects] = useState(false);
  const [searchFilters, setSearchFilters] =
    useState<ISalesProspectSearchFilters>(emptySearchFilters);
  const [actions, setActions] = useState({
    sendSms: false,
    showSidebar: false,
  });
  const [isExporting, setIsExporting] = useState(false);

  const {
    isPending: isGetSalesProspectListLoading,
    onSubmit: getSalesProspectList,
  } = useAbortableCall(
    async (
      values: {
        reset?: boolean;
        clearFilters?: boolean;
        employeeId?: number | null;
      },
      { signal },
    ) => {
      if (!UserInfo) return null;

      const activeFilters = values.clearFilters
        ? emptySearchFilters
        : searchFilters;
      if (values.clearFilters) setSearchFilters(emptySearchFilters);

      setSalesProspectList({} as IGetSalesProspectResponse);

      const response = await getAllSalesProspect(
        {
          Page: !values.reset ? pageNumber : 1,
          PageSize: !values.reset ? pageSize : 25,
          Title: activeFilters.Title || undefined,
          TargetFullName: activeFilters.TargetFullName || undefined,
          ProductId: activeFilters.ProductId ?? undefined,
          PositionInOrganization:
            activeFilters.PositionInOrganization ?? undefined,
          CellPhoneNumber: activeFilters.CellPhoneNumber || undefined,
          TelephoneNumber: activeFilters.TelephoneNumber || undefined,
          Source: activeFilters.Source ?? undefined,
          SalesProspectsStatus: activeFilters.SalesProspectsStatus ?? undefined,
          SalesProspectCreateReason:
            activeFilters.SalesProspectCreateReason ?? undefined,
          Rank: activeFilters.Rank ?? undefined,
          EmployeeId: values.employeeId,
          IranCityId: activeFilters.IranCityId ?? undefined,
          TargetCompany: activeFilters.TargetCompany || undefined,
          MarketerName: activeFilters.MarketerName || undefined,
          Converted: activeFilters.Converted ?? undefined,
          FromDate: toApiDateTime(activeFilters.FromDate),
          ToDate: toApiDateTime(activeFilters.ToDate, true),
        },
        { signal },
      );

      if (!response) return null;
      return response as unknown as IGetSalesProspectResponse;
    },
    (data) => {
      if (!data) return;
      setSalesProspectList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_TICKETS_LIST", error),
  );

  const getProductsList = async () => {
    try {
      const data = await getProductsSelectList({});
      setProductsList(data?.data);
      return data?.data;
    } catch (err) {
      console.log(err);
    }
  };

  const exportToExcelHandler = async () => {
    setIsExporting(true);
    try {
      const blob = await exportToExcel({
        employeeId: onlyMyProspects ? currentEmployeeId : null,
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `sales-prospects-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("ERROR_IN_EXPORT_EXCEL", error);
      toast.error("خطا در دریافت خروجی اکسل");
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getProductsList();
  }, []);

  const addSalesProspect = async () => {};

  const isLoading = isGetSalesProspectListLoading || isExporting;

  const currentEmployeeId = useAppSelector(
    (state) => state.user.userInfo?.employeeId,
  );

  const getFilteredSalesProspectList = (values: {
    reset?: boolean;
    clearFilters?: boolean;
    employeeId?: number | null;
  }) => {
    const activeFilters = values.clearFilters
      ? emptySearchFilters
      : searchFilters;
    const employeeId =
      values.employeeId !== undefined
        ? values.employeeId
        : (activeFilters.EmployeeId ??
          (onlyMyProspects ? currentEmployeeId : null));

    return getSalesProspectList({ ...values, employeeId });
  };

  const values: ICtxValue = {
    states: {
      pageNumber,
      pageSize,
      salesProspectList,
      selectedSalesProspect,
      isLoading,
      productsList,
      onlyMyProspects,
      searchFilters,
      actions,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedSalesProspect,
      setActions,
      setOnlyMyProspects,
      setSearchFilters,
    },
    handlers: {
      getSalesProspectList: getFilteredSalesProspectList,
      addSalesProspect,
      exportToExcelHandler,
    },
  };

  return <SalesProspectCtx value={values}>{children}</SalesProspectCtx>;
};

export { SalesProspectProvider, SalesProspectCtx };
