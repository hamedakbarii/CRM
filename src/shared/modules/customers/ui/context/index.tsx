// CustomersProvider.tsx
import { createContext, useState, useCallback, useEffect } from "react";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomer, getCustomers } from "../../services";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import {
  CustomerFilterTypeEnum,
  ICtxValue,
  ICustomerFilterState,
  IProductsList,
} from "./interface";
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
import { localStoragesName } from "@/shared/constants/enums";
import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";
import moment from "jalali-moment";
import { getProductsSelectList } from "@/shared/services";

const CustomersContext = createContext<ICtxValue | null>(null);

const defaultFilterState: ICustomerFilterState = {
  pageNumber: 1,
  pageSize: 25,
  name: "",
  accountType: null,
  centerType: null,
  iranCity: null,
  guideName: "",
  softwareStatus: null,
  serviceType: null,
  serverType: null,
  uniqueId: "",
  status: null,
  managementFollowUp: null,
  centerDetailsTypes: [],
  departmentTypes: [],
  duePurchesDateRange: { from: null, to: null },
  contactName: "",
  contactPhone: "",
  productId: null,
};

const CustomersProvider = ({
  children,
  initialFetch = true,
}: {
  children: React.ReactNode;
  initialFetch?: boolean;
}) => {
  const storedData = localStorageUtils.getItem(
    localStoragesName.customerParamsKey,
  ) as any;

  // States
  const [customersList, setCustomersList] =
    useState<IGetCustomersResponse | null>(null);
  const [customer, setCustomer] = useState<IGetCustomerResponse | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<
    IGetCustomersResponse["list"][number] | null
  >(null);
  const [customerFilter, setCustomerFilter] = useState<CustomerFilterTypeEnum>(
    storedData?.customerFilter ?? CustomerFilterTypeEnum.All,
  );
  const [filtersByState, setFiltersByState] = useState<
    Record<CustomerFilterTypeEnum, ICustomerFilterState>
  >({
    [CustomerFilterTypeEnum.All]:
      storedData?.filters?.[CustomerFilterTypeEnum.All] ?? defaultFilterState,
    [CustomerFilterTypeEnum.CustomersNeedSupport]:
      storedData?.filters?.[CustomerFilterTypeEnum.CustomersNeedSupport] ??
      defaultFilterState,
    [CustomerFilterTypeEnum.HasExpiringSupport]:
      storedData?.filters?.[CustomerFilterTypeEnum.HasExpiringSupport] ??
      defaultFilterState,
    [CustomerFilterTypeEnum.ManagementFollowUp]:
      storedData?.filters?.[CustomerFilterTypeEnum.ManagementFollowUp] ??
      defaultFilterState,
  });
  const [productsList, setProductsList] = useState<IProductsList>();
  const [selectedProduct, setSelectedProduct] = useState<any>();

  // Callbacks
  const getCurrentFilters = useCallback(
    () => filtersByState[customerFilter],
    [filtersByState, customerFilter],
  );
  const updateCurrentFilters = useCallback(
    (updates: Partial<ICustomerFilterState>) => {
      setFiltersByState((prev) => ({
        ...prev,
        [customerFilter]: { ...prev[customerFilter], ...updates },
      }));
    },
    [customerFilter],
  );
  const setPageNumber = useCallback(
    (value: number) => updateCurrentFilters({ pageNumber: value }),
    [updateCurrentFilters],
  );
  const setPageSize = useCallback(
    (value: number) => updateCurrentFilters({ pageSize: value }),
    [updateCurrentFilters],
  );
  const setName = useCallback(
    (value: string) => updateCurrentFilters({ name: value }),
    [updateCurrentFilters],
  );
  const setAccountType = useCallback(
    (value: AccountType | null) => updateCurrentFilters({ accountType: value }),
    [updateCurrentFilters],
  );
  const setCenterType = useCallback(
    (value: CenterTypes | null) => updateCurrentFilters({ centerType: value }),
    [updateCurrentFilters],
  );
  const setIranCity = useCallback(
    (value: IAutoCompleteUIOptions<string, number> | null) =>
      updateCurrentFilters({ iranCity: value }),
    [updateCurrentFilters],
  );
  const setGuideName = useCallback(
    (value: string) => updateCurrentFilters({ guideName: value }),
    [updateCurrentFilters],
  );
  const setContactName = useCallback(
    (value: string) => updateCurrentFilters({ contactName: value }),
    [updateCurrentFilters],
  );
  const setContactPhone = useCallback(
    (value: string) => updateCurrentFilters({ contactPhone: value }),
    [updateCurrentFilters],
  );
  const setProductId = useCallback(
    (value: number | null) => updateCurrentFilters({ productId: value }),
    [updateCurrentFilters],
  );
  const setSoftwareStatus = useCallback(
    (value: SoftwareStatus | null) =>
      updateCurrentFilters({ softwareStatus: value }),
    [updateCurrentFilters],
  );
  const setServiceType = useCallback(
    (value: ServiceTypes | null) =>
      updateCurrentFilters({ serviceType: value }),
    [updateCurrentFilters],
  );
  const setServerType = useCallback(
    (value: ServerTypes | null) => updateCurrentFilters({ serverType: value }),
    [updateCurrentFilters],
  );
  const setUniqueId = useCallback(
    (value: string) => updateCurrentFilters({ uniqueId: value }),
    [updateCurrentFilters],
  );
  const setStatus = useCallback(
    (value: Status | null) => updateCurrentFilters({ status: value }),
    [updateCurrentFilters],
  );
  const setManagementFollowUp = useCallback(
    (value: Status | null) =>
      updateCurrentFilters({ managementFollowUp: value }),
    [updateCurrentFilters],
  );
  const setCenterDetailsTypes = useCallback(
    (
      value: IAutoCompleteUIOptions<
        ICenterDetailsTypesLabel,
        CenterDetailsTypes
      >[],
    ) => updateCurrentFilters({ centerDetailsTypes: value }),
    [updateCurrentFilters],
  );
  const setDepartmentTypes = useCallback(
    (value: IAutoCompleteUIOptions<IDepartmentTypesLabel, DepartmentTypes>[]) =>
      updateCurrentFilters({ departmentTypes: value }),
    [updateCurrentFilters],
  );
  const setDuePurchesDateRange = useCallback(
    (value: DayRange) => updateCurrentFilters({ duePurchesDateRange: value }),
    [updateCurrentFilters],
  );

  const {
    isPending: isGetCustomersListLoading,
    onSubmit: getCustomersListRaw,
  } = useAbortableCall(
    async (
      values: {
        reset?: boolean;
        filterStatus?: CustomerFilterTypeEnum;
        productId?: number | null;
      },
      { signal },
    ) => {
      const { reset, filterStatus, productId } = values;
      const currentFilter = reset
        ? CustomerFilterTypeEnum.All
        : (filterStatus ?? customerFilter);
      const current = reset
        ? defaultFilterState
        : filtersByState[currentFilter];

      if (reset) {
        updateCurrentFilters(defaultFilterState);
        setSelectedCustomer(null);
      }

      const { from, to } = current.duePurchesDateRange;
      const StartPurchesDateFrom =
        !reset && from
          ? moment(
              `${from.year}/${from.month}/${from.day}`,
              "jYYYY/jMM/jDD",
            ).format("YYYY-M-D")
          : undefined;
      const EndPurchesDateTo =
        !reset && to
          ? moment(`${to.year}/${to.month}/${to.day}`, "jYYYY/jMM/jDD").format(
              "YYYY-M-D",
            )
          : undefined;

      let CustomersNeedSupport: boolean | undefined = undefined;
      let HasExpiringSupport: boolean | undefined = undefined;
      let ManagementFollowUpParam: boolean | undefined = undefined;

      switch (currentFilter) {
        case CustomerFilterTypeEnum.CustomersNeedSupport:
          CustomersNeedSupport = true;
          break;
        case CustomerFilterTypeEnum.HasExpiringSupport:
          HasExpiringSupport = true;
          break;
        case CustomerFilterTypeEnum.ManagementFollowUp:
          ManagementFollowUpParam = true;
          break;
        default:
          break;
      }

      const params = {
        Q: current.name || undefined,
        AccountType: current.accountType ?? undefined,
        CenterType: current.centerType ?? undefined,
        IranCityId: current.iranCity?.value ?? undefined,
        GuideName: current.guideName || undefined,
        SoftwareStatus: current.softwareStatus ?? undefined,
        ServiceType: current.serviceType ?? undefined,
        ServerType: current.serverType ?? undefined,
        CenterUniqId: current.uniqueId || undefined,
        Status: current.status !== null ? Boolean(current.status) : undefined,
        ManagementFollowUp:
          ManagementFollowUpParam ??
          (current.managementFollowUp !== null
            ? Boolean(current.managementFollowUp)
            : undefined),
        CenterDetailsType:
          current.centerDetailsTypes.length > 0
            ? current.centerDetailsTypes.map((o) => o.value)
            : undefined,
        DepartmentType:
          current.departmentTypes.length > 0
            ? current.departmentTypes.map((o) => o.value)
            : undefined,
        PageNumber: reset ? 1 : current.pageNumber,
        PageSize: reset ? 25 : current.pageSize,
        FromPurchaseDate: StartPurchesDateFrom,
        UpToPurchaseDate: EndPurchesDateTo,
        CustomersNeedSupport,
        HasExpiringSupport,
        contactName: current.contactName || undefined,
        contactPhone: current.contactPhone || undefined,
        productId: productId ?? current.productId ?? undefined,
      };

      setSelectedCustomer(null);
      const { data } = await getCustomers(params, { signal });
      return data;
    },
    (data) => setCustomersList(data),
    (error) => console.log("ERROR_IN_GETTING_CUSTOMERS_LIST", error),
  );

  const getProductsList = async () => {
    try {
      const data = await getProductsSelectList({});
      return data?.data;
    } catch (err) {
      console.log(err);
    }
  };

  const getCustomersList = useCallback(
    (values?: Parameters<typeof getCustomersListRaw>[0]) => {
      getCustomersListRaw(values || {});
    },
    [getCustomersListRaw],
  );

  useEffect(() => {
    if (!initialFetch) return;

    const current = getCurrentFilters();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPageNumber(current.pageNumber);
    setPageSize(current.pageSize);
    setName(current.name);
    setAccountType(current.accountType);
    setCenterType(current.centerType);
    setIranCity(current.iranCity);
    setGuideName(current.guideName);
    setSoftwareStatus(current.softwareStatus);
    setServiceType(current.serviceType);
    setServerType(current.serverType);
    setUniqueId(current.uniqueId);
    setStatus(current.status);
    setManagementFollowUp(current.managementFollowUp);
    setCenterDetailsTypes(current.centerDetailsTypes);
    setDepartmentTypes(current.departmentTypes);
    setDuePurchesDateRange(current.duePurchesDateRange);
    getCustomersList({ filterStatus: customerFilter });
    setContactName(current.contactName);
    setContactPhone(current.contactPhone);
  }, [customerFilter, initialFetch]);

  const { isPending: isGetCustomerByIdLoading, onSubmit: getCustomerById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getCustomer(id, { signal });
        return data;
      },
      (data) => setCustomer(data),
      (error) => console.log("ERROR_IN_GETTING_CUSTOMER", error),
    );

  const handlePersistParams = useCallback(() => {
    const data = {
      customerFilter,
      filters: filtersByState,
    };
    localStorageUtils.setItem(localStoragesName.customerParamsKey, data);
  }, [customerFilter, filtersByState]);

  useEffect(() => {
    handlePersistParams();
  }, [handlePersistParams]);

  const fetchProductsList = async () => {
    try {
      const data = (await getProductsList()) as any;
      setProductsList(data);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProductsList();
  }, []);

  const currentFilters = getCurrentFilters();
  const isLoading = isGetCustomersListLoading || isGetCustomerByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customersList,
      customer,
      selectedCustomer,
      customerFilter,
      ...currentFilters,
      filterType: undefined,
      productsList,
      selectedProduct,
    },
    actions: {
      setCustomerFilter,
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
      setDuePurchesDateRange,
      setContactName,
      setContactPhone,
      setProductsList,
      setFilterType: function (): void {
        throw new Error("Function not implemented.");
      },
      setSelectedProduct,
      setProductId,
    },
    handlers: {
      getCustomersList,
      getCustomerById,
      handlePersistParams,
      getProductsList,
    },
  };

  return (
    <CustomersContext.Provider value={values}>
      {children}
    </CustomersContext.Provider>
  );
};

export { CustomersContext, CustomersProvider };
