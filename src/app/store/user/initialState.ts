import { ILoginResponse } from "@/features/auth/services/models/login";
import { localStoragesName, User } from "@/shared/constants/enums";
import { IInitialStateStoreUser } from "./interfaces/InitialState";
import localStorageUtils from "@/shared/lib/utils/localStorage";

const userRoles = localStorageUtils.getItem(localStoragesName.userRoles) as
  | User[]
  | undefined;
const tenants = localStorageUtils.getItem(localStoragesName.tenants) as
  | ILoginResponse["tenants"]
  | undefined;
const userInfo = localStorageUtils.getItem(localStoragesName.userInfo);
const token = localStorageUtils.getItem(localStoragesName.token) as
  | ILoginResponse["jwtToken"]
  | undefined;
const userType = localStorageUtils.getItem(localStoragesName.userType);

export const initialUserStoreState: IInitialStateStoreUser = {
  token,
  userType: userType ? Number(userType) : undefined,
  userRoles,
  tenants,
  userInfo,
};
