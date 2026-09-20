import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface ICreateCustomerContactBody {
  fullName: string;
  email?: string;
  phone: string;
  position: JobPosition;
  isPrimaryForSoftware: boolean;
  customerId: number;
  sendMessage: boolean;
  personPrefix: number;
}
