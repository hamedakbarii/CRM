import { AccountType } from "@/shared/constants/enums/accountType";
import { CenterDetailsTypes } from "@/shared/constants/enums/centerDetailsTypes";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { DepartmentTypes } from "@/shared/constants/enums/departmentTypes";
import { PurchaseStatus } from "@/shared/constants/enums/purchaseStatus";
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
  CenterDetailsType?: CenterDetailsTypes[];
  DepartmentType?: DepartmentTypes[];
  PageNumber?: number;
  PageSize?: number;
}

interface IGetCustomersResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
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
  purchaseStatus: PurchaseStatus;
  lastSoftwareStatus: SoftwareStatus;
  guideName: string | null;
  guidePhone: string | null;
}

export { IGetCustomersParams, IGetCustomersResponse };
