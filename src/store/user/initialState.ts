import { ILoginResponse } from "@/features/auth/services/models/login";
import { localStoragesName, User } from "../../constants/enums";
import { IInitialStateStoreUser } from "./interfaces/InitialState";
import sessionStorageUtils from "@/lib/utils/sessionStorage";

const userRoles = sessionStorageUtils.getItem(localStoragesName.userRoles) as
  | User[]
  | undefined;
const userInfo = sessionStorageUtils.getItem(localStoragesName.userInfo);
const token = sessionStorageUtils.getItem(localStoragesName.token) as
  | ILoginResponse["jwtToken"]
  | undefined;
const userType = Number(
  sessionStorageUtils.getItem(localStoragesName.userType)
) as User;

export const initialUserStoreState: IInitialStateStoreUser = {
  token,
  userType,
  userRoles,
  userInfo,
};
