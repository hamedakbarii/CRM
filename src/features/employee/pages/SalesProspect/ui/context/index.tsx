import { createContext, useEffect, useState } from "react";
import { ICtxValue } from "./interface";
import { getAllSalesProspect } from "../../services";
import {
  IGetSalesProspectList,
  IGetSalesProspectResponse,
} from "../../services/types";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { UserInfo } from "@/shared/modules/customers/pages/shared/ui/userInfo";
import { getProductsSelectList } from "@/shared/services";

const SalesProspectCtx = createContext<ICtxValue | null>(null);

const SalesProspectProvider = ({ children }: { children: React.ReactNode }) => {
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [salesProspectList, setSalesProspectList] =
    useState<IGetSalesProspectResponse>({} as IGetSalesProspectResponse);
  const [selectedSalesProspect, setSelectedSalesProspect] =
    useState<IGetSalesProspectList | null>(null);
  const [productsList, setProductsList] = useState<any>();
  const [actions, setActions] = useState({
    sendSms: false,
  });

  const {
    isPending: isGetSalesProspectListLoading,
    onSubmit: getSalesProspectList,
  } = useAbortableCall(
    async (values: { reset?: boolean }, { signal }) => {
      if (!UserInfo) return null;

      const { reset } = values;

      // if (reset) {
      //   setName("");
      //   setTicketStatus("");
      //   setCustomer(null);
      //   setCreateDateRange({
      //     from: null,
      //     to: null,
      //   });
      //   setPageNumber(1);
      //   setPageSize(25);
      //   localStorageUtils.removeItem(localStoragesName.ticketParamsKey);
      // }

      setSalesProspectList({} as IGetSalesProspectResponse);

      const response = await getAllSalesProspect(
        {
          Page: !reset ? pageNumber : 1,
          PageSize: !reset ? pageSize : 25,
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getProductsList();
  }, []);

  const addSalesProspect = async () => {};

  const isLoading = isGetSalesProspectListLoading;

  const values: ICtxValue = {
    states: {
      pageNumber,
      pageSize,
      salesProspectList,
      selectedSalesProspect,
      isLoading,
      productsList,
      actions,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedSalesProspect,
      setActions,
    },
    handlers: {
      getSalesProspectList,
      addSalesProspect,
    },
  };

  return <SalesProspectCtx value={values}>{children}</SalesProspectCtx>;
};

export { SalesProspectProvider, SalesProspectCtx };
