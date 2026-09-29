import localStorageUtils from "@/shared/lib/utils/localStorage";

import { localStoragesName } from "@/shared/constants/enums";
import { ILoginResponse } from "@/features/auth/services/models/login";

const normalizeTokenValue = (
  token?: ILoginResponse["jwtToken"] | string | null,
) => {
  if (!token) return null;
  if (typeof token === "string") return token;
  if (typeof token === "object" && "token" in token && token.token) {
    return token.token;
  }

  return null;
};

export const defaultHeaders = () => {
  const token = localStorageUtils.getItem(localStoragesName.token) as
    | ILoginResponse["jwtToken"]
    | string
    | undefined;

  const normalizedToken = normalizeTokenValue(token);
  if (!normalizedToken) return null;

  return { Authorization: `Bearer ${normalizedToken}` };
};
