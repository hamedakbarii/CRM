import { AccountType } from "@/shared/constants/enums/accountType";

export interface ICreateCustomerBody {
  name: string;
  accountType: AccountType;
  userName: string;
  picture?: string;
  pictureExtension?: string;
}
