import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import { User } from "@/shared/constants/enums";
import { adminRoutes } from "./admin";
import { employeeRoutes } from "./employee";
import { publicRoutes } from "../publicRoutes";

const usePrivateRoutes = () => {
  const { userType } = useAppSelector((state) => state.user);

  switch (userType) {
    case User.Admin:
      return adminRoutes;
    case User.Employee:
      return employeeRoutes;
    default:
      return publicRoutes;
  }
};

export default usePrivateRoutes;
