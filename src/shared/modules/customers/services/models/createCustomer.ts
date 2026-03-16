import { AccountType } from "@/shared/constants/enums/accountType";
import { CenterDetailsTypes } from "@/shared/constants/enums/centerDetailsTypes";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { DepartmentTypes } from "@/shared/constants/enums/departmentTypes";
import { DeploymentTypes } from "@/shared/constants/enums/deploymentTypes";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { PaymentMethods } from "@/shared/constants/enums/paymentMethods";
import { PurchaseStatus } from "@/shared/constants/enums/purchaseStatus";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";

export interface ICreateCustomerBody {
  centerName: string;
  accountType: AccountType;
  userName: string;
  picture?: {
    picture: string;
    pictureExtension: string;
    type: FolderFileTypes;
  };
  logo?: {
    picture: string;
    pictureExtension: string;
    type: FolderFileTypes;
  };
  iranCityId?: number;
  displayName: string;
  uniqId?: string;
  address?: string;
  departmentType?: {
    departmentType: DepartmentTypes;
  }[];
  centerType?: CenterTypes;
  serviceType?: ServiceTypes;
  serverType?: ServerTypes;
  deploymentType?: DeploymentTypes;
  purchaseStatus?: PurchaseStatus;
  phones?: string[];
  centerDetailsType?: {
    centerDetailsType: CenterDetailsTypes;
  }[];
  purchaseDate?: string;
  psbCompanyName?: string;
  website?: string;
  posDeviceIPAddress?: string;
  terminalNumber?: string;
  smsPrivateLineNumber?: string;
  smsUserName?: string;
  smsPassword?: string;
  managementFollowUp: boolean;
  status: boolean;
  nationalId?: string;
  registrationNumber?: string;
  files?: {
    picture: string;
    pictureExtension: string;
    type: FolderFileTypes;
    pictureType: number;
  }[];
  smsNumberNotification?: string;
  dorsandeskUserName?: string;
  dorsandeskPassword?: string;
  anydeskUserName?: string;
  anydeskPassword?: string;
  ipServer?: string;
  serverAdministratorUserName?: string;
  serverAdministratorPassword?: string;
  guideName?: string;
  guidePhone?: string;
  softwareStatus: { softwareStatus: SoftwareStatus }[];
  password: string;
  payments?: {
    psbName?: string;
    description?: string;
    posDeviceIPAddress?: string;
    terminalNumber?: string;
    paymentMethod: PaymentMethods;
  }[];
}

// NEW
// website
