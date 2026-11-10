import { ILoginResponse } from "@/features/auth/services/models/login";
import { localStoragesName } from "@/shared/constants/enums";
import {
  IGetUserDetailApiResponse,
  IGetUserDetailResponse,
  normalizeUserRoles,
} from "@/shared/services/models/accountServices";
import { IInitialStateStoreUser } from "./interfaces/InitialState";
import localStorageUtils from "@/shared/lib/utils/localStorage";

const storedUserRoles = localStorageUtils.getItem(
  localStoragesName.userRoles,
) as
  | IGetUserDetailApiResponse["userRoles"]
  | undefined;
const tenants = localStorageUtils.getItem(localStoragesName.tenants) as
  | ILoginResponse["tenants"]
  | undefined;
const storedUserInfo = localStorageUtils.getItem(
  localStoragesName.userInfo,
) as IGetUserDetailApiResponse | undefined;
const userInfo: IGetUserDetailResponse | undefined = storedUserInfo
  ? {
      ...storedUserInfo,
      userRoles: normalizeUserRoles(storedUserInfo.userRoles),
    }
  : undefined;
const token = localStorageUtils.getItem(localStoragesName.token) as
  | ILoginResponse["jwtToken"]
  | undefined;
const userType = localStorageUtils.getItem(localStoragesName.userType);

export const initialUserStoreState: IInitialStateStoreUser = {
  token,
  userType: userType ? Number(userType) : undefined,
  userRoles: storedUserRoles
    ? normalizeUserRoles(storedUserRoles)
    : undefined,
  tenants,
  userInfo,
};
