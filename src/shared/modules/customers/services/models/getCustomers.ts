import { AccountType } from "@/shared/constants/enums/accountType";
import { CenterDetailsTypes } from "@/shared/constants/enums/centerDetailsTypes";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { DepartmentTypes } from "@/shared/constants/enums/departmentTypes";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";
import { IPagination } from "@/shared/constants/types";

interface IGetCustomersParams {
  Q?: string;
  AccountType?: AccountType;
  CenterType?: CenterTypes;
  IranCityId?: number;
  GuideName?: string;
  SoftwareStatus?: SoftwareStatus;
  ServiceType?: ServiceTypes;
  ServerType?: ServerTypes;
  CenterUniqId?: string;
  Status?: boolean;
  ManagementFollowUp?: boolean;
  CustomersNeedSupport?: boolean;
  HasExpiringSupport?: boolean;
  CenterDetailsType?: CenterDetailsTypes[];
  DepartmentType?: DepartmentTypes[];
  PageNumber?: number;
  PageSize?: number;
  CustomerId?: number;
  FromPurchaseDate?: string;
  UpToPurchaseDate?: string;
  productId?: number | null;
}

interface IGetCustomersResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  contactCount: any;
  customerContractCount: number;
  customerId: number;
  displayName: string;
  centerName: string;
  accountType: AccountType;
  createDate: string;
  status: boolean;
  userId: number;
  userName: string;
  picture: string | null;
  softwareStatus: SoftwareStatus;
  centerType: CenterTypes;
  serviceType: ServiceTypes;
  iranCityName: string | null;
  purchaseDate: string;
  managementFollowUp: boolean;
  lastSoftwareStatus: SoftwareStatus;
  guideName: string | null;
  guidePhone: string | null;
  contracts: [
    {
      productName: string;
      startDate: string;
      endDate: string;
      isActive: boolean;
      daysRemining: number;
    },
  ];
}

export { IGetCustomersParams, IGetCustomersResponse };
