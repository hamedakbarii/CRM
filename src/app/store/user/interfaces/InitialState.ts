import { IGetUserDetailResponse } from "@/shared/services/models/accountServices";
import { User } from "@/shared/constants/enums";
import { ILoginResponse } from "@/features/auth/services/models/login";

export interface IInitialStateStoreUser {
  token?: ILoginResponse["jwtToken"];
  userInfo?: IGetUserDetailResponse;
  userType?: User;
  userRoles?: User[];
  tenants?: ILoginResponse["tenants"];
}
