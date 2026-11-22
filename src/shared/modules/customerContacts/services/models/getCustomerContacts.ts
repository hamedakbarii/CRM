import { JobPosition } from "@/shared/constants/enums/jobPosition";
// import { IPagination } from "@/shared/constants/types";

interface IGetCustomerContactsParams {
  RecordType: number;
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetCustomerContactsResponse {
  id: number;
  fullName: string;
  email: string | null;
  phone: string;
  position: JobPosition;
  customerId: number;
  isPrimaryForSoftware: boolean;
  sendMessage: boolean;
  personPrefix: {
    key: number;
    label: string;
  };
}

// interface IList {
//   id: number;
//   fullName: string;
//   email: string | null;
//   phone: string;
//   position: JobPosition;
//   customerId: number;
//   isPrimaryForSoftware: boolean;
// }

export { IGetCustomerContactsParams, IGetCustomerContactsResponse };
