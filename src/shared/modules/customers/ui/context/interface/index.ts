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
  customerFilter: any;
  duePurchesDateRange: DayRange;
}
interface IActions {
  setDuePurchesDateRange: Dispatch<SetStateAction<DayRange>>;
  setCustomer: Dispatch<SetStateAction<IGetCustomerResponse | null>>;
  setSelectedCustomer: Dispatch<
    SetStateAction<IGetCustomersResponse["list"][number] | null>
  >;
  setPageNumber: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  setName: Dispatch<SetStateAction<string>>;

  setAccountType: Dispatch<SetStateAction<AccountType | null>>;
  setCenterType: Dispatch<SetStateAction<CenterTypes | null>>;
  setIranCity: Dispatch<
    SetStateAction<IAutoCompleteUIOptions<string, number> | null>
  >;
  setGuideName: Dispatch<SetStateAction<string>>;
  setSoftwareStatus: Dispatch<SetStateAction<SoftwareStatus | null>>;
  setServiceType: Dispatch<SetStateAction<ServiceTypes | null>>;
  setServerType: Dispatch<SetStateAction<ServerTypes | null>>;
  setUniqueId: Dispatch<SetStateAction<string>>;
  setStatus: Dispatch<SetStateAction<Status | null>>;
  setManagementFollowUp: Dispatch<SetStateAction<Status | null>>;
  setCenterDetailsTypes: Dispatch<
    SetStateAction<
      IAutoCompleteUIOptions<ICenterDetailsTypesLabel, CenterDetailsTypes>[]
    >
  >;
  setDepartmentTypes: Dispatch<
    SetStateAction<
      IAutoCompleteUIOptions<IDepartmentTypesLabel, DepartmentTypes>[]
    >
  >;
  setCustomerFilter: Dispatch<SetStateAction<any>>;
}
interface IHandlers {
  getCustomersList: (values: { reset?: boolean }) => void;
  getCustomerById: (id: number) => void;
  handlePersistParams: () => void;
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
}

enum CustomerFilterTypeEnum {
  All = 1,
  NeedSupport = 2,
  PotentialSupport = 3,
  NeedFollowUp = 4,
}

export { ICtxValue, ICustomerParams, CustomerFilterTypeEnum };
