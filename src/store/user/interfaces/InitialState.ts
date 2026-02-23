import { IGetUserDetailResponse } from "@/common/services/models/accountServices";
import { User } from "@/constants/enums";
import { ILoginResponse } from "@/features/auth/services/models/login";

export interface IInitialStateStoreUser {
  token?: ILoginResponse["jwtToken"];
  userInfo?: IGetUserDetailResponse;
  userType?: User;
  prevUserType?: User;
  userRoles?: User[];
}
