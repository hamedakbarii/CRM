import { ILicenseData, IGetLicensesResponse } from "./interface";
import { createContext, useState } from "react";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getLicenses } from "@/shared/modules/customers/services";

export interface ICtxValue {
  states: {
    isLoading: boolean;
    licensesList: IGetLicensesResponse | null;
    selectedLicense: ILicenseData | null;
    customerId: number;
    pageNumber: number;
    pageSize: number;
    name: string; 
    actions: {
      add: boolean;
      edit: boolean;
    };
  };
  actions: {
    setSelectedLicense: (license: ILicenseData | null) => void;
    setPageNumber: (page: number) => void;
    setPageSize: (size: number) => void;
    setName: (name: string) => void;
    setActions: (actions: { add: boolean; edit: boolean }) => void;
  };
  handlers: {
    getLicensesList: (values: { reset?: boolean }) => void;
  };
}

interface CustomerLicensesProviderProps {
  customerId: number;
  children: React.ReactNode;
}

const CustomerLicensesContext = createContext<ICtxValue | null>(null);

const CustomerLicensesProvider = ({
  customerId,
  children,
}: CustomerLicensesProviderProps) => {
  const [licensesList, setLicensesList] =
    useState<IGetLicensesResponse | null>(null);
  
  const [selectedLicense, setSelectedLicense] = useState<
    IGetLicensesResponse["list"][number] | null
  >(null);
  
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [name, setName] = useState(""); 
  
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const {
    isPending: isGetLicensesListLoading,
    onSubmit: getLicensesList,
  } = useAbortableCall(
    async (values: { reset?: boolean } = {}, { signal }) => {
      const { reset } = values;
      
      if (reset) {
        setName("");
        setPageNumber(1);
        setPageSize(25);
      }
      setSelectedLicense(null);
      
      // فراخوانی سرویس
      const { data } = await getLicenses(
        customerId, 
        { signal }
      );

      if (!data) return null;

      // تبدیل آرایه پاسخ به ساختار استاندارد IGetLicensesResponse
      // چون سرویس شما مستقیماً آرایه برمی‌گرداند، آن را در یک آبجکت با کلید list قرار می‌دهیم
      const formattedResponse: IGetLicensesResponse = {
        list: data as any, // یا data as ILicenseData[]
        pagination: null, // چون در پاسخ فعلی pagination نیست
      };

      return formattedResponse;
    },
    (data) => {
      setLicensesList(data);
    },
    (error) => console.log("ERROR_IN_GETTING_LICENSES_LIST", error)
  );

  const isLoading = isGetLicensesListLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      licensesList,
      customerId,
      selectedLicense,
      pageNumber,
      pageSize,
      name,
      actions,
    },
    actions: {
      setSelectedLicense,
      setPageNumber,
      setPageSize,
      setName,
      setActions,
    },
    handlers: {
      getLicensesList,
    },
  };

  return (
    <CustomerLicensesContext value={values}>{children}</CustomerLicensesContext>
  );
};

export { CustomerLicensesContext, CustomerLicensesProvider };