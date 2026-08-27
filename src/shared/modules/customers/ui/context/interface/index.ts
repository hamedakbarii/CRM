import { Dispatch, SetStateAction } from "react";
import { IGetCustomersResponse } from "../../../services/models/getCustomers";
import { IGetCustomerResponse } from "../../../services/models/getCustomer";
import { AccountType } from "@/shared/constants/enums/accountType";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";
import { Status } from "@/shared/constants/enums/status";
import {
  CenterDetailsTypes,
  ICenterDetailsTypesLabel,
} from "@/shared/constants/enums/centerDetailsTypes";
import {
  DepartmentTypes,
  IDepartmentTypesLabel,
} from "@/shared/constants/enums/departmentTypes";
import { DayRange } from "@hassanmojab/react-modern-calendar-datepicker";

interface ICtxValue {
  states: IStates;
  actions: IActions;
  handlers: IHandlers;
}

interface IStates {
  isLoading: boolean;
  customersList: IGetCustomersResponse | null;
  customer: IGetCustomerResponse | null;
  selectedCustomer: IGetCustomersResponse["list"][number] | null;
  pageNumber: number;
  pageSize: number;
  name: string;
  accountType: AccountType | null;
  centerType: CenterTypes | null;
  iranCity: IAutoCompleteUIOptions<string, number> | null;
  guideName: string;
  softwareStatus: SoftwareStatus | null;
  serviceType: ServiceTypes | null;
  serverType: ServerTypes | null;
  uniqueId: string;
  status: Status | null;
  managementFollowUp: Status | null;
  centerDetailsTypes: IAutoCompleteUIOptions<
    ICenterDetailsTypesLabel,
    CenterDetailsTypes
  >[];
  departmentTypes: IAutoCompleteUIOptions<
    IDepartmentTypesLabel,
    DepartmentTypes
  >[];
  customerFilter: CustomerFilterTypeEnum | undefined;
  duePurchesDateRange: DayRange;
  contactName: string;
  contactPhone: string;
  filterType: any;
  productsList: IProductsList | undefined;
  selectedProduct: any;
  productId: number | null;
}

interface IActions {
  setDuePurchesDateRange: (value: DayRange) => void;
  setCustomer: Dispatch<SetStateAction<IGetCustomerResponse | null>>;
  setSelectedCustomer: Dispatch<
    SetStateAction<IGetCustomersResponse["list"][number] | null>
  >;
  setPageNumber: (value: number) => void;
  setPageSize: (value: number) => void;
  setName: (value: string) => void;
  setAccountType: (value: AccountType | null) => void;
  setCenterType: (value: CenterTypes | null) => void;
  setIranCity: (value: IAutoCompleteUIOptions<string, number> | null) => void;
  setGuideName: (value: string) => void;
  setContactName: (value: string) => void;
  setContactPhone: (value: string) => void;
  setSoftwareStatus: (value: SoftwareStatus | null) => void;
  setServiceType: (value: ServiceTypes | null) => void;
  setServerType: (value: ServerTypes | null) => void;
  setUniqueId: (value: string) => void;
  setStatus: (value: Status | null) => void;
  setManagementFollowUp: (value: Status | null) => void;
  setCenterDetailsTypes: (
    value: IAutoCompleteUIOptions<
      ICenterDetailsTypesLabel,
      CenterDetailsTypes
    >[],
  ) => void;
  setDepartmentTypes: (
    value: IAutoCompleteUIOptions<IDepartmentTypesLabel, DepartmentTypes>[],
  ) => void;
  setCustomerFilter: (value: CustomerFilterTypeEnum) => void;
  setFilterType: (value: any) => void;
  setProductsList: (value: IProductsList) => void;
  setSelectedProduct: any;
  setProductId: (value: number | null) => void;
}

interface IHandlers {
  getCustomersList: (values?: {
    reset?: boolean;
    filterStatus?: CustomerFilterTypeEnum;
    productId: number | null;
  }) => void;
  getCustomerById: (id: number) => void;
  handlePersistParams: () => void;
  getProductsList: () => void;
}

interface ICustomerParams {
  name: string;
  accountType: AccountType | null;
  centerType: CenterTypes | null;
  iranCity: IAutoCompleteUIOptions<string, number> | null;
  guideName: string;
  softwareStatus: SoftwareStatus | null;
  serviceType: ServiceTypes | null;
  serverType: ServerTypes | null;
  uniqueId: string;
  status: Status | null;
  managementFollowUp: Status | null;
  centerDetailsTypes: IAutoCompleteUIOptions<
    ICenterDetailsTypesLabel,
    CenterDetailsTypes
  >[];
  departmentTypes: IAutoCompleteUIOptions<
    IDepartmentTypesLabel,
    DepartmentTypes
  >[];
  customerFilter?: string;
  needSupportFilter?: boolean;
  potentialSupportFilter?: boolean;
  needFollowUpFilter?: boolean;
}

enum CustomerFilterTypeEnum {
  All = 1,
  CustomersNeedSupport = 2,
  HasExpiringSupport = 3,
  ManagementFollowUp = 4,
}

interface ICustomerFilterState {
  pageNumber: number;
  pageSize: number;
  name: string;
  accountType: AccountType | null;
  centerType: CenterTypes | null;
  iranCity: IAutoCompleteUIOptions<string, number> | null;
  guideName: string;
  softwareStatus: SoftwareStatus | null;
  serviceType: ServiceTypes | null;
  serverType: ServerTypes | null;
  uniqueId: string;
  status: Status | null;
  managementFollowUp: Status | null;
  centerDetailsTypes: IAutoCompleteUIOptions<
    ICenterDetailsTypesLabel,
    CenterDetailsTypes
  >[];
  departmentTypes: IAutoCompleteUIOptions<
    IDepartmentTypesLabel,
    DepartmentTypes
  >[];
  duePurchesDateRange: DayRange;
  contactName: string;
  contactPhone: string;
  productId: number | null;
}

interface IProductsList {
  list: [
    {
      value: number;
      id: number;
      name: string;
    },
  ];
}

export {
  ICtxValue,
  ICustomerParams,
  CustomerFilterTypeEnum,
  ICustomerFilterState,
  IProductsList,
};
