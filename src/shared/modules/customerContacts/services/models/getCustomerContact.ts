import { JobPosition } from "@/shared/constants/enums/jobPosition";

export interface IGetCustomerContactResponse {
  id: number;
  fullName: string;
  email: string | null;
  phone: string;
  position: JobPosition;
  customerId: number;
  isPrimaryForSoftware: boolean;
  personPrefix: {
    label: string;
    key: number;
  };
}
