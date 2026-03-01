import { AccountType } from "@/shared/constants/enums/accountType";

interface IGetCustomerResponse {
  customerId: number;
  name: string;
  accountType: AccountType;
  createDate: string;
  status: boolean;
  userId: number;
  userName: string;
  picture: string | null;
}

export { IGetCustomerResponse };
