import { AccountType } from "@/shared/constants/enums/accountType";
import { CenterDetailsTypes } from "@/shared/constants/enums/centerDetailsTypes";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { DepartmentTypes } from "@/shared/constants/enums/departmentTypes";
import { DeploymentTypes } from "@/shared/constants/enums/deploymentTypes";
import { PictureTypes } from "@/shared/constants/enums/pictureTypes";
import { PurchaseStatus } from "@/shared/constants/enums/purchaseStatus";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";

interface IGetCustomerResponse {
  customerId: number;
  name: string;
  accountType: AccountType;
  createDate: string;
  status: boolean;
  userId: number;
  userName: string;
  picture?: {
    picture: string;
    type: PictureTypes;
  };
  logo?: {
    picture: string;
    type: PictureTypes;
  };
  iranProvinceName?: string;
  iranProvinceId?: number;
  iranCityName?: string;
  iranCityId?: number;
  centerName?: string;
  uniqId?: string;
  address?: string;
  guideName?: string;
  guidePhone?: string;
  sofwareStatus?: SoftwareStatus;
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
}

export { IGetCustomerResponse };
