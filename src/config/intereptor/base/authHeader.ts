import { localStoragesName } from "@/constants/enums";

export const defaultHeaders = () => {
  const token = sessionStorage.getItem(localStoragesName.centerToken) || "";

  if (!token) return null;
  return { Authorization: `Bearer ${token}` };
};
