import { ILoginResponse } from "@/features/auth/services/models/login";
import { localStoragesName, User } from "../../constants/enums";
import { IInitialStateStoreUser } from "./interfaces/InitialState";
import localStorageUtils from "@/lib/utils/localStorage";

const userRoles = localStorageUtils.getItem(localStoragesName.userRoles) as
  | User[]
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
  userInfo,
};
