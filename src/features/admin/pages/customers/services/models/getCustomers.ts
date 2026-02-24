import { AccountType } from "@/shared/constants/enums/accountType";
import { IPagination } from "@/shared/constants/types";

interface IGetCustomersParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetCustomersResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  customerId: number;
  name: string;
  accountType: AccountType;
  createDate: string;
  status: boolean;
  userId: number;
  userName: string;
  picture: string | null;
}

export { IGetCustomersParams, IGetCustomersResponse };
