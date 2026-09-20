import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface ICreateCustomerContactBody {
  fullName: string;
  email?: string;
  phone: string;
  position: JobPosition;
  isPrimaryForSoftware: boolean;
  sendMessage?: boolean;
  personPrefix?: number;
}
