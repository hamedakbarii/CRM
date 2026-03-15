import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";
import { ICreateCustomerBody } from "./createCustomer";

export interface IEditCustomerBody
  extends Omit<ICreateCustomerBody, "softwareStatus" | "password"> {
  userId: number;
  id: number;
  softwareStatusList: {
    softwareStatus: SoftwareStatus;
    id: number;
    updateById?: number;
  }[];
  password?: string;
}
