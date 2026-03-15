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
  centerName: string;
  accountType: AccountType;
  createDate: string;
  userId: number;
  userName: string;
  picture: string | null;
  logo: string | null;
  iranProvinceName: string | null;
  iranProvinceId: number | null;
  iranCityName: string | null;
  iranCityId: number | null;
  displayName: string | null;
  uniqId: string | null;
  address: string | null;
  guideName: string | null;
  guidePhone: string | null;
  departmentType: DepartmentTypes[] | null;
  centerType: CenterTypes | null;
  serviceType: ServiceTypes | null;
  serverType: ServerTypes | null;
  deploymentType: DeploymentTypes | null;
  purchaseStatus: PurchaseStatus | null;
  phones: string[] | null;
  centerDetailsType: CenterDetailsTypes[] | null;
  purchaseDate: string | null;
  psbCompanyName: string | null;
  posDeviceIPAddress: string | null;
  terminalNumber: string | null;
  smsPrivateLineNumber: string | null;
  smsUserName: string | null;
  smsPassword: string | null;
  managementFollowUp: boolean;
  status: boolean;
  nationalId: string | null;
  registrationNumber: string | null;
  files: {
    id: number;
    filePath: string;
    fileName: string;
    createDate: string;
  }[];
  softwareStatus: {
    id: number;
    softwareStatus: SoftwareStatus;
    updateDate: string;
    updateById: number;
  }[];
}

export { IGetCustomerResponse };
