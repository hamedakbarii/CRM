import { IPagination } from "@/shared/constants/types";

interface IGetCustomerNotesParams {
  CustomerId?: number;
  EmployeeId?: number;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetCustomerNotesResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  id: number;
  customerNoteId: number;
  content: string;
  createdAt: string;
  employeeId: number;
  employeeFullName: string;
  customerId: number;
  haveFiles: boolean;
  customerFullName: string;
  updateTime: string;
  creteTime: string;
  updateDate: string;
}

export { IGetCustomerNotesParams, IGetCustomerNotesResponse };
