import { createContext, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomer, getCustomers } from "../../services";

import { ICtxValue } from "./interface";
import { IGetCustomersResponse } from "../../services/models/getCustomers";
import { IGetCustomerResponse } from "../../services/models/getCustomer";
import { AccountType } from "@/shared/constants/enums/accountType";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { Status } from "@/shared/constants/enums/status";
import {
  CenterDetailsTypes,
  ICenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import {
  DepartmentTypes,
  IDepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";

const CustomersContext = createContext<ICtxValue | null>(null);

const CustomersProvider = ({ children }: { children: React.ReactNode }) => {
  const [customersList, setCustomersList] =
    useState<IGetCustomersResponse | null>(null);
  const [customer, setCustomer] = useState<IGetCustomerResponse | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<
    IGetCustomersResponse["list"][number] | null
  >(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  // TODO: Refactor use the useReducer hook for better DX
  const [name, setName] = useState("");
  const [accountType, setAccountType] = useState<AccountType | null>(null);
  const [centerType, setCenterType] = useState<CenterTypes | null>(null);
  const [iranCity, setIranCity] = useState<IAutoCompleteUIOptions<
    string,
    number
  > | null>(null);
  const [guideName, setGuideName] = useState("");
  const [softwareStatus, setSoftwareStatus] = useState<SoftwareStatus | null>(
    null
  );
  const [serviceType, setServiceType] = useState<ServiceTypes | null>(null);
  const [serverType, setServerType] = useState<ServerTypes | null>(null);
  const [uniqueId, setUniqueId] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const [managementFollowUp, setManagementFollowUp] = useState<Status | null>(
    null
  );
  const [centerDetailsTypes, setCenterDetailsTypes] = useState<
    IAutoCompleteUIOptions<ICenterDetailsTypesLabel, CenterDetailsTypes>[]
  >([]);
  const [departmentTypes, setDepartmentTypes] = useState<
    IAutoCompleteUIOptions<IDepartmentTypesLabel, DepartmentTypes>[]
  >([]);

  const { isPending: isGetCustomersListLoading, onSubmit: getCustomersList } =
    useAbortableCall(
      async (values: { reset?: boolean }, { signal }) => {
        const { reset } = values;

        if (reset) {
          setName("");
          setAccountType(null);
          setCenterType(null);
          setIranCity(null);
          setGuideName("");
          setSoftwareStatus(null);
          setServiceType(null);
          setServerType(null);
          setUniqueId("");
          setStatus(null);
          setManagementFollowUp(null);
          setCenterDetailsTypes([]);
          setDepartmentTypes([]);
          setPageNumber(1);
          setPageSize(25);
        }

        setSelectedCustomer(null);

        const { data } = await getCustomers(
          {
            Q: !reset ? (name ? name : undefined) : undefined,
            AccountType: !reset
              ? accountType !== null
                ? accountType
                : undefined
              : undefined,
            CenterType: !reset
              ? centerType !== null
                ? centerType
                : undefined
              : undefined,
            IranCityId: !reset
              ? iranCity
                ? iranCity.value
                : undefined
              : undefined,
            GuideName: !reset ? (guideName ? guideName : undefined) : undefined,
            SoftwareStatus: !reset
              ? softwareStatus !== null
                ? softwareStatus
                : undefined
              : undefined,
            ServiceType: !reset
              ? serviceType !== null
                ? serviceType
                : undefined
              : undefined,
            ServerType: !reset
              ? serverType !== null
                ? serverType
                : undefined
              : undefined,
            CenterUniqId: !reset
              ? uniqueId
                ? uniqueId
                : undefined
              : undefined,
            Status: !reset
              ? status !== null
                ? Boolean(status)
                : undefined
              : undefined,
            ManagementFollowUp: !reset
              ? managementFollowUp !== null
                ? Boolean(managementFollowUp)
                : undefined
              : undefined,
            CenterDetailsType: !reset
              ? centerDetailsTypes.length > 0
                ? centerDetailsTypes.map((o) => o.value)
                : undefined
              : undefined,
            DepartmentType: !reset
              ? departmentTypes.length > 0
                ? departmentTypes.map((o) => o.value)
                : undefined
              : undefined,
            PageNumber: !reset ? pageNumber : 1,
            PageSize: !reset ? pageSize : 25,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setCustomersList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CUSTOMERS_LIST", error)
    );

  const { isPending: isGetCustomerByIdLoading, onSubmit: getCustomerById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getCustomer(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setCustomer(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CUSTOMER", error)
    );

  const isLoading = isGetCustomersListLoading || isGetCustomerByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customersList,
      customer,
      selectedCustomer,
      pageNumber,
      pageSize,
      name,
      accountType,
      centerType,
      iranCity,
      guideName,
      softwareStatus,
      serviceType,
      serverType,
      uniqueId,
      status,
      managementFollowUp,
      centerDetailsTypes,
      departmentTypes,
    },
    actions: {
      setCustomer,
      setSelectedCustomer,
      setPageNumber,
      setPageSize,
      setName,
      setAccountType,
      setCenterType,
      setIranCity,
      setGuideName,
      setSoftwareStatus,
      setServiceType,
      setServerType,
      setUniqueId,
      setStatus,
      setManagementFollowUp,
      setCenterDetailsTypes,
      setDepartmentTypes,
    },
    handlers: {
      getCustomersList,
      getCustomerById,
    },
  };

  return <CustomersContext value={values}>{children}</CustomersContext>;
};

export { CustomersContext, CustomersProvider };
