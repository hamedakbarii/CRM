import { AccountType } from "@/shared/constants/enums/accountType";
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

// TODO: Change the model
interface IList {
  id: number;
  customerId: number;
  customerName: number;
  name: string;
  content: string;
  accountType: AccountType;
  createDate: string;
  status: boolean;
  userId: number;
  userName: string;
  picture: string | null;
}

export { IGetCustomerNotesParams, IGetCustomerNotesResponse };
