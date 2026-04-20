import { JobPosition } from "@/shared/constants/enums/jobPosition";
import { IPagination } from "@/shared/constants/types";

interface IGetSupportAndContractsParams {
  Q?: string;
  CustomerId?: number;
  PageNumber?: number;
  PageSize?: number;
}
interface IGetCustomerContactsResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  fullName: string;
  email: string | null;
  phone: string;
  position: JobPosition;
  customerId: number;
  isPrimaryForSoftware: boolean;
}
export {IGetSupportAndContractsParams , IGetCustomerContactsResponse}