import localStorageUtils from "@/shared/lib/utils/localStorage";

import { localStoragesName } from "@/shared/constants/enums";
import { ILoginResponse } from "@/features/auth/services/models/login";

export const defaultHeaders = () => {
  const token = localStorageUtils.getItem(localStoragesName.token) as
    | ILoginResponse["jwtToken"]
    | undefined;

  if (!token) return null;
  return { Authorization: `Bearer ${token.token}` };
};
