import { createContext, useEffect, useState } from "react";
import { ICtxValue } from "./interface";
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

const SalesProspectProvider = ({ children }: { children: React.ReactNode }) => {
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [salesProspectList, setSalesProspectList] =
    useState<IGetSalesProspectResponse>({} as IGetSalesProspectResponse);
  const [selectedSalesProspect, setSelectedSalesProspect] =
    useState<IGetSalesProspectList | null>(null);
  const [productsList, setProductsList] = useState<any>();
  const [onlyMyProspects, setOnlyMyProspects] = useState(false);
  const [actions, setActions] = useState({
    sendSms: false,
  });
  const [isExporting, setIsExporting] = useState(false);

  const {
    isPending: isGetSalesProspectListLoading,
    onSubmit: getSalesProspectList,
  } = useAbortableCall(
    async (
      values: { reset?: boolean; employeeId?: number | null },
      { signal },
    ) => {
      if (!UserInfo) return null;

      const { reset } = values;

      setSalesProspectList({} as IGetSalesProspectResponse);

      const response = await getAllSalesProspect(
        {
          Page: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
          employeeId: values.employeeId,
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
    employeeId?: number | null;
  }) => {
    const employeeId =
      values.employeeId !== undefined
        ? values.employeeId
        : onlyMyProspects
          ? currentEmployeeId
          : null;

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
      actions,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedSalesProspect,
      setActions,
      setOnlyMyProspects,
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
