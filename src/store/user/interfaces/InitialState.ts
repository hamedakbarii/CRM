import { User } from "@/constants/enums";
import { ILoginResponse } from "@/features/auth/services/models/login";

export interface IInitialStateStoreUser {
  token?: ILoginResponse["jwtToken"];
  userInfo?: { id: number; firstName: string; lastName: string };
  userType?: User;
  prevUserType?: User;
  userRoles?: User[];
}
