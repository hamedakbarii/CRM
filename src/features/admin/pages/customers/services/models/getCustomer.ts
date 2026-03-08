import { AccountType } from "@/shared/constants/enums/accountType";
import { CenterDetailsTypes } from "@/shared/constants/enums/centerDetailsTypes";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { DepartmentTypes } from "@/shared/constants/enums/departmentTypes";
import { DeploymentTypes } from "@/shared/constants/enums/deploymentTypes";
import { PurchaseStatus } from "@/shared/constants/enums/purchaseStatus";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";

interface IGetCustomerResponse {
  customerId: number;
  name: string;
  accountType: AccountType;
  createDate: string;
  userId: number;
  userName: string;
  picture: string | null;
  logo: string | null;
  iranProvinceName?: string;
  iranProvinceId?: number;
  iranCityName?: string;
  iranCityId?: number;
  centerName?: string;
  uniqId?: string;
  address?: string;
  guideName?: string;
  guidePhone?: string;
  departmentType?: DepartmentTypes;
  centerType?: CenterTypes;
  serviceType?: ServiceTypes;
  serverType?: ServerTypes;
  deploymentType?: DeploymentTypes;
  purchaseStatus?: PurchaseStatus;
  phones?: string[];
  centerDetailsType?: CenterDetailsTypes[];
  purchaseDate?: string;
  psbCompanyName?: string;
  posDeviceIPAddress?: string;
  terminalNumber?: string;
  smsPrivateLineNumber?: string;
  smsUserName?: string;
  smsPassword?: string;
  managementFollowUp: boolean;
  status: boolean;
  nationalId?: string;
  registrationNumber?: string;
  files: {
    picture: string;
    pictureExtension: string;
  }[];
  softwareStatus: {
    id: number;
    softwareStatus: SoftwareStatus;
    updateDate: string;
    updateById: number;
  }[];
}

export { IGetCustomerResponse };
